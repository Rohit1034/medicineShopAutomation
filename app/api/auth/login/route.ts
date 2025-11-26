import { MongoClient } from "mongodb"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017"
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

export async function POST(request: Request) {
  let client: MongoClient | null = null
  try {
    const { email, password, role } = await request.json()

    // Validation
    if (!email || !password || !role) {
      return Response.json(
        { error: "Missing required fields: email, password, role" },
        { status: 400 }
      )
    }

    if (role !== "pharmacist" && role !== "shop_owner") {
      return Response.json(
        { error: "Invalid role. Must be 'pharmacist' or 'shop_owner'" },
        { status: 400 }
      )
    }

    client = new MongoClient(MONGO_URI)
    await client.connect()
    const db = client.db("medicine_shop")

    // Determine collection based on role
    const collectionName = role === "pharmacist" ? "pharmacists" : "shop_owners"
    const collection = db.collection(collectionName)

    // Find user by email
    const user = await collection.findOne({ email })
    if (!user) {
      return Response.json(
        { error: "User not found. Please register first." },
        { status: 404 }
      )
    }

    // Compare password
    const passwordMatch = await bcrypt.compare(password, user.password)
    if (!passwordMatch) {
      return Response.json(
        { error: "Invalid password" },
        { status: 401 }
      )
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user._id.toString(),
        email: user.email,
        role: role,
        name: user.name,
      },
      JWT_SECRET,
      { expiresIn: "24h" }
    )

    return Response.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        userId: user._id.toString(),
        email: user.email,
        name: user.name,
        role: role,
        mobile: user.mobile,
      },
    })
  } catch (error) {
    console.error("[API] Error during login:", error)
    return Response.json(
      { error: "Server error: " + String(error).slice(0, 100) },
      { status: 500 }
    )
  } finally {
    if (client) {
      await client.close()
    }
  }
}
