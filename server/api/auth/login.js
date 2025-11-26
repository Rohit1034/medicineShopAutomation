// API Endpoint: POST /api/auth/login
// JWT authentication for users

import jwt from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

export async function POST(request) {
  try {
    const { email, password, role } = await request.json()

    // Query MongoDB for user
    // const user = await usersCollection.findOne({ email });
    // if (!user || !bcrypt.compareSync(password, user.password)) {
    //   return Response.json({ error: 'Invalid credentials' }, { status: 401 });
    // }

    // Generate JWT token (mock)
    const token = jwt.sign({ email, role, userId: "mock-id" }, JWT_SECRET, { expiresIn: "24h" })

    return Response.json({
      success: true,
      token,
      user: { email, role },
      message: "Login successful",
    })
  } catch (error) {
    return Response.json({ error: "Server error" }, { status: 500 })
  }
}
