# test_mshop_unit.py
import unittest
from datetime import datetime, timedelta
from unittest.mock import patch, MagicMock

from flask import Flask
from werkzeug.security import generate_password_hash

# --- Replace these with your actual project modules ---
# from mshop.models import db, User, Medicine, Inventory, Sale, Invoice
# from mshop.controllers import user_controller, medicine_controller, inventory_controller, sales_controller, admin_controller

# For the scaffold we assume the names above exist. Replace as necessary.

def create_initial_data(app, db, User, Medicine, Inventory, Sale):
    """
    Seed DB with:
    - 2 users
    - 2 medicines with inventory
    - 1 past sale for medicine2 (to test delete guard)
    """
    with app.app_context():
        # Users
        u1 = User(id=1, username='cust1', email='cust1@test.com',
                  password_hash=generate_password_hash('pwd1'), is_admin=False)
        u2 = User(id=2, username='admin', email='admin@test.com',
                  password_hash=generate_password_hash('adminpwd'), is_admin=True)
        db.session.add_all([u1, u2])

        # Medicines
        m1 = Medicine(id=1, sku='MED001', name='Paracetamol', price=12.50, expiry_date=(datetime.utcnow() + timedelta(days=365)).date())
        m2 = Medicine(id=2, sku='MED002', name='Amoxicillin', price=45.00, expiry_date=(datetime.utcnow() + timedelta(days=200)).date())
        db.session.add_all([m1, m2])

        # Inventory
        inv1 = Inventory(id=1, medicine_id=1, quantity=100)
        inv2 = Inventory(id=2, medicine_id=2, quantity=10)
        db.session.add_all([inv1, inv2])

        # Existing sale for medicine2 (so deletion is prevented in tests)
        sale_time = datetime.utcnow() - timedelta(days=10)
        s1 = Sale(id=1, customer_id=1, total_amount=45.00, created_at=sale_time)
        # create sale item linking to medicine 2 (schema dependent)
        # e.g., SaleItem(sale_id=1, medicine_id=2, qty=1, unit_price=45.0)
        db.session.add(s1)
        db.session.commit()

class TestMedicineShop(unittest.TestCase):
    def setUp(self):
        # Create test Flask app and in-memory DB
        self.app = Flask(__name__)
        self.app.config['TESTING'] = True
        self.app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
        self.app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
        # import db and models here (adjust path)
        from mshop.models import db, User, Medicine, Inventory, Sale, SaleItem, Invoice
        self.db = db
        self.User = User
        self.Medicine = Medicine
        self.Inventory = Inventory
        self.Sale = Sale
        self.SaleItem = SaleItem
        self.Invoice = Invoice

        db.init_app(self.app)
        with self.app.app_context():
            db.create_all()
            # Seed data
            create_initial_data(self.app, db, User, Medicine, Inventory, Sale)

    def tearDown(self):
        with self.app.app_context():
            self.db.session.remove()
            self.db.drop_all()

    # Unit A: User registration
    def test_register_new_user_success(self):
        with self.app.app_context():
            new_user = self.User(username='cust_new', email='cust_new@test.com',
                                 password_hash=generate_password_hash('pw'))
            self.db.session.add(new_user)
            self.db.session.commit()
            self.assertIsNotNone(self.User.query.filter_by(username='cust_new').first())

    def test_register_existing_username_fails(self):
        with self.app.app_context():
            existing = self.User(username='cust1', email='cust1dup@test.com',
                                  password_hash=generate_password_hash('pw'))
            # Simulate controller validation: attempt to add duplicate username should not be allowed
            # Depending on your app, duplicate check may raise or be prevented by unique constraint.
            self.db.session.add(existing)
            with self.assertRaises(Exception):
                self.db.session.commit()
            self.db.session.rollback()

    # Unit B: Add medicine uniqueness
    def test_add_unique_medicine_success(self):
        with self.app.app_context():
            initial_count = self.Medicine.query.count()
            med = self.Medicine(sku='MED100', name='Ibuprofen', price=20.0, expiry_date=(datetime.utcnow() + timedelta(days=400)).date())
            self.db.session.add(med)
            self.db.session.commit()
            self.assertEqual(self.Medicine.query.count(), initial_count + 1)

    def test_add_duplicate_sku_fails(self):
        with self.app.app_context():
            dup = self.Medicine(sku='MED001', name='DupName', price=10.0, expiry_date=(datetime.utcnow() + timedelta(days=200)).date())
            self.db.session.add(dup)
            with self.assertRaises(Exception):
                self.db.session.commit()
            self.db.session.rollback()

    # Unit C/D: Sale creation & stock decrement
    def test_create_sale_decrements_stock_and_creates_invoice(self):
        with self.app.app_context():
            # Prepare sale of 2 units of MED001
            inv = self.Inventory.query.filter_by(medicine_id=1).first()
            initial_qty = inv.quantity
            # Use sales controller function if present, else mimic transaction
            from mshop.controllers.sales_controller import create_sale  # adjust import
            sale_data = {
                'customer_id': 1,
                'items': [{'sku': 'MED001', 'qty': 2}],
                'payment_method': 'cash',
                'discount': 0.0,
            }
            invoice = create_sale(sale_data)  # should perform stock decrement and invoice creation
            # Reload inventory
            inv = self.Inventory.query.filter_by(medicine_id=1).first()
            self.assertEqual(inv.quantity, initial_qty - 2)
            self.assertIsNotNone(invoice)
            # check invoice totals (depending on your implementation)
            self.assertAlmostEqual(invoice.total_amount, 2 * 12.50, places=2)

    def test_create_sale_insufficient_stock_fails(self):
        with self.app.app_context():
            from mshop.controllers.sales_controller import create_sale
            sale_data = {
                'customer_id': 1,
                'items': [{'sku': 'MED002', 'qty': 9999}],  # only 10 available in seed
                'payment_method': 'cash',
                'discount': 0.0,
            }
            with self.assertRaises(Exception):
                create_sale(sale_data)
            # ensure stock unchanged
            inv = self.Inventory.query.filter_by(medicine_id=2).first()
            self.assertEqual(inv.quantity, 10)

    # Unit E: Delete medicine guard
    def test_delete_medicine_with_sales_fails(self):
        with self.app.app_context():
            # Attempt to delete medicine 2 which has a past sale seeded
            from mshop.controllers.admin_controller import delete_medicine
            with self.assertRaises(Exception):
                delete_medicine('MED002', admin_user_id=2)
            # ensure record still exists
            self.assertIsNotNone(self.Medicine.query.filter_by(sku='MED002').first())

if __name__ == '__main__':
    unittest.main()
