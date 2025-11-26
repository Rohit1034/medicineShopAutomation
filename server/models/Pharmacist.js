// Mongoose Schema for Pharmacists
export const pharmacistSchema = {
  email: String, // Required - unique
  password: String, // Required - hashed with bcrypt
  name: String,
  mobile: String, // Phone number
  licenseNumber: String, // Pharmacy license
  createdAt: Date,
  updatedAt: Date,
}
