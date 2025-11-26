export async function GET(request) {
  try {
    // Connect to MongoDB
    const { MongoClient } = require("mongodb")
    const client = new MongoClient(process.env.MONGODB_URI)

    await client.connect()
    const db = client.db("medicine_shop")
    const medicinesCollection = db.collection("medicines")

    // Fetch all medicines
    const medicines = await medicinesCollection.find({}).toArray()

    await client.close()

    return Response.json({
      success: true,
      data: medicines.map((med) => ({
        medicineId: med._id?.toString() || med.medicineId,
        tradeName: med.tradeName,
        genericName: med.genericName,
        strength: med.strength,
        dosageForm: med.dosageForm,
        quantity: med.quantity,
        expiryDate: med.expiryDate,
        unitPrice: med.unitPrice,
        batchNumber: med.batchNumber,
      })),
    })
  } catch (error) {
    console.error("[v0] Error fetching medicines:", error)
    return Response.json({ error: "Failed to fetch medicines: " + error.message }, { status: 500 })
  }
}
