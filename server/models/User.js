// Mongoose Schema for Users (Shop Owners & Pharmacists)
export const userSchema = {
  email: String, // Required - unique
  password: String, // Required - hashed
  name: String, // Required
  role: String, // "shop_owner" or "pharmacist"
  shopId: String, // Reference to shop
  createdAt: Date,
  updatedAt: Date,
}
