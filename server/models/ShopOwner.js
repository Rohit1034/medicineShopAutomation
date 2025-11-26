// Mongoose Schema for Shop Owners
export const shopOwnerSchema = {
  email: String, // Required - unique
  password: String, // Required - hashed with bcrypt
  name: String,
  mobile: String, // Phone number
  shopName: String, // Store/shop name
  licenseNumber: String, // Shop license
  createdAt: Date,
  updatedAt: Date,
}
