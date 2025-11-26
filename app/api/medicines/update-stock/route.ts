export async function POST(request: Request) {
  try {
    const { medicineId, quantity } = await request.json()

    if (!medicineId || quantity === undefined) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    if (quantity <= 0) {
      return Response.json(
        { error: "Quantity must be greater than 0" },
        { status: 400 }
      )
    }

    const { MongoClient, ObjectId } = await import("mongodb")
    const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/medicine_shop"
    const client = new MongoClient(mongoUri)

    try {
      await client.connect()
      const db = client.db("medicine_shop")
      const medicinesCollection = db.collection("medicines")

      const result = await medicinesCollection.updateOne(
        { _id: new ObjectId(medicineId) },
        {
          $inc: { quantity: Number(quantity) },
          $set: { updatedAt: new Date() },
        }
      )

      if (result.matchedCount === 0) {
        return Response.json(
          { error: "Medicine not found" },
          { status: 404 }
        )
      }

      return Response.json({
        success: true,
        message: "Stock updated successfully",
        medicineId,
        addedQuantity: quantity,
      })
    } finally {
      await client.close()
    }
  } catch (error) {
    console.error("[API] Error updating stock:", error)
    return Response.json(
      { error: "Server error" },
      { status: 500 }
    )
  }
}
