# tests/conftest.py
import pytest
import io
from datetime import datetime, timedelta

@pytest.fixture(scope='function')
def app():
    from flask import Flask
    app = Flask(__name__)
    app.config['TESTING'] = True
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    return app

@pytest.fixture(scope='function')
def db_setup(app):
    # initialize DB and seed
    from mshop.models import db, User, Medicine, Inventory, Sale, SaleItem, Invoice
    db.init_app(app)
    with app.app_context():
        db.create_all()
        # create initial data similar to unittest scaffold
        from tests.seed import create_initial_data  # optional: keep seed in tests/seed.py
        create_initial_data(app, db, User, Medicine, Inventory, Sale)
        yield db
        db.session.remove()
        db.drop_all()
