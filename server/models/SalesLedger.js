// Mongoose Schema for Sales Transactions
export const salesLedgerSchema = {
  saleId: String, // Unique transaction ID
  medicines: [
    {
      medicineId: String,
      tradeName: String,
      quantity: Number,
      unitPrice: Number,
      totalPrice: Number,
      expiryDate: Date,
    },
  ],
  subtotal: Number,
  gstAmount: Number,
  gstRate: Number, // India GST rates (5%, 12%, 18%)
  discount: Number,
  totalAmount: Number,
  paymentMethod: String,
  pharmacistId: String,
  saleDate: Date,
  receiptPrinted: Boolean,
  createdAt: Date,
}
