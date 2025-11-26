export async function GET(request: Request) {
  try {
    const { MongoClient } = await import("mongodb")
    const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/medicine_shop"
    const client = new MongoClient(mongoUri)

    try {
      await client.connect()
      const db = client.db("medicine_shop")
      const medicinesCollection = db.collection("medicines")

      const medicines = await medicinesCollection
        .find({})
        .map((doc: any) => ({
          medicineId: doc._id.toString(),
          tradeName: doc.tradeName,
          genericName: doc.genericName,
          strength: doc.strength,
          dosageForm: doc.dosageForm,
          quantity: doc.quantity || 0,
          expiryDate: doc.expiryDate,
          unitPrice: doc.unitSellingPrice,
          batchNumber: doc.batchNumber,
          medicineCode: doc.medicineCode,
        }))
        .toArray()

      return Response.json({
        success: true,
        data: medicines,
      })
    } finally {
      await client.close()
    }
  } catch (error) {
    console.error("[API] Error fetching medicines:", error)
    return Response.json(
      { error: "Failed to fetch medicines" },
      { status: 500 }
    )
  }
}
