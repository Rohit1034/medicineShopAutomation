export async function POST(request: Request) {
  try {
    const data = await request.json()

    // Validation
    if (!data.vendorName || !data.vendorEmail) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // Import MongoDB client
    const { MongoClient } = await import("mongodb")
    const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/medicine_shop"
    const client = new MongoClient(mongoUri)

    try {
      await client.connect()
      const db = client.db("medicine_shop")
      const vendorsCollection = db.collection("vendors")

      // Check for duplicate email
      const existingVendor = await vendorsCollection.findOne({
        $or: [
          { vendorEmail: data.vendorEmail },
          { vendorName: data.vendorName },
        ],
      })

      if (existingVendor) {
        return Response.json(
          { error: "Vendor with this name or email already exists" },
          { status: 400 }
        )
      }

      // Create vendor document
      const vendorDoc = {
        vendorName: data.vendorName,
        vendorEmail: data.vendorEmail,
        vendorPhone: data.vendorPhone || "",
        vendorAddress: data.vendorAddress || "",
        vendorCity: data.vendorCity || "",
        vendorState: data.vendorState || "",
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      // Insert into database
      const result = await vendorsCollection.insertOne(vendorDoc)

      return Response.json({
        success: true,
        vendorId: result.insertedId.toString(),
        message: "Vendor registered successfully",
      })
    } finally {
      await client.close()
    }
  } catch (error) {
    console.error("[API] Error registering vendor:", error)
    return Response.json(
      { error: "Server error" },
      { status: 500 }
    )
  }
}
