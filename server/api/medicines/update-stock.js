import { MongoClient, ObjectId } from "mongodb"

export async function POST(request) {
  try {
    const { medicineId, quantity } = await request.json()

    if (!medicineId || !quantity || quantity <= 0) {
      return Response.json({ error: "Invalid medicine ID or quantity" }, { status: 400 })
    }

    const client = new MongoClient(process.env.MONGODB_URI)
    await client.connect()
    const db = client.db("medicine_shop")
    const medicinesCollection = db.collection("medicines")

    const result = await medicinesCollection.findOneAndUpdate(
      { _id: new ObjectId(medicineId) },
      { $inc: { quantity: quantity } },
      { returnDocument: "after" },
    )

    if (!result) {
      await client.close()
      return Response.json({ error: "Medicine not found" }, { status: 404 })
    }

    await client.close()

    console.log("[v0] Stock added successfully:", medicineId, quantity)

    return Response.json({
      success: true,
      message: "Stock updated successfully",
      newQuantity: result.quantity,
    })
  } catch (error) {
    console.error("[v0] Error updating stock:", error)
    return Response.json({ error: "Server error: " + error.message }, { status: 500 })
  }
}
