import { MongoClient } from "mongodb"
import bcrypt from "bcryptjs"

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017"

async function getDb() {
  const client = new MongoClient(MONGO_URI)
  await client.connect()
  return client.db("medicine_shop")
}

export async function POST(request: Request) {
  let client: MongoClient | null = null
  try {
    const { email, password, mobile, role, name } = await request.json()

    // Validation
    if (!email || !password || !mobile || !role || !name) {
      return Response.json(
        { error: "Missing required fields: email, password, mobile, role, name" },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return Response.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 }
      )
    }

    if (!email.includes("@")) {
      return Response.json(
        { error: "Invalid email format" },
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

    // Check if user already exists
    const existingUser = await collection.findOne({ email })
    if (existingUser) {
      return Response.json(
        { error: "User with this email already exists" },
        { status: 409 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create new user
    const newUser = {
      email,
      password: hashedPassword,
      name,
      mobile,
      role,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await collection.insertOne(newUser)

    return Response.json({
      success: true,
      message: `${role === "pharmacist" ? "Pharmacist" : "Shop Owner"} account created successfully`,
      userId: result.insertedId.toString(),
    })
  } catch (error) {
    console.error("[API] Error during registration:", error)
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
