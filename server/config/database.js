// MongoDB Connection Configuration
// This would connect to your MongoDB instance
export const mongoConfig = {
  name: "medicine_shop_db",
  collections: {
    medicines: "medicines",
    batches: "medicine_batches",
    vendors: "vendors",
    users: "users",
    salesLedger: "sales_ledger",
  },
}

// Example MongoDB Connection
// import mongoose from 'mongoose';
// const uri = process.env.MONGODB_URI;
// mongoose.connect(uri);
