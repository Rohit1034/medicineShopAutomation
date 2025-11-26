export async function POST(request: Request) {
  try {
    const { tradeName, batchNumber } = await request.json()

    if (!tradeName || !batchNumber) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    const { MongoClient } = await import("mongodb")
    const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/medicine_shop"
    const client = new MongoClient(mongoUri)

    try {
      await client.connect()
      const db = client.db("medicine_shop")
      const medicinesCollection = db.collection("medicines")

      const duplicate = await medicinesCollection.findOne({
        $or: [
          { batchNumber: batchNumber },
          { tradeName: tradeName },
        ],
      })

      return Response.json({
        isDuplicate: !!duplicate,
        message: duplicate ? "Medicine already exists" : "Medicine is unique",
      })
    } finally {
      await client.close()
    }
  } catch (error) {
    console.error("[API] Error checking duplicate:", error)
    return Response.json(
      { error: "Server error" },
      { status: 500 }
    )
  }
}
