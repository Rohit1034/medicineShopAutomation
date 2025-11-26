export async function POST(request: Request) {
  try {
    const data = await request.json()

    if (!data.tradeName || !data.genericName || !data.batchNumber) {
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

      const existingMedicine = await medicinesCollection.findOne({
        $or: [
          { batchNumber: data.batchNumber },
          { tradeName: data.tradeName, strength: data.strength },
        ],
      })

      if (existingMedicine) {
        return Response.json(
          { error: "Medicine with this batch number or similar already exists" },
          { status: 400 }
        )
      }

      const medicineCode = generateEAN13(data.tradeName, data.batchNumber)

      const medicineDoc = {
        tradeName: data.tradeName,
        genericName: data.genericName,
        strength: data.strength,
        dosageForm: data.dosageForm,
        batchNumber: data.batchNumber,
        expiryDate: new Date(data.expiryDate),
        vendorName: data.vendorName,
        vendorQuantity: Number(data.vendorQuantity) || 0,
        unitSellingPrice: Number(data.unitSellingPrice),
        purchasePrice: Number(data.purchasePrice),
        medicineCode,
        quantity: Number(data.quantity) || 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const result = await medicinesCollection.insertOne(medicineDoc)

      return Response.json({
        success: true,
        medicineCode,
        medicineId: result.insertedId.toString(),
        message: "Medicine registered successfully",
      })
    } finally {
      await client.close()
    }
  } catch (error) {
    console.error("[API] Error registering medicine:", error)
    return Response.json(
      { error: `Server error: ${error instanceof Error ? error.message : "Unknown error"}` },
      { status: 500 }
    )
  }
}

function generateEAN13(tradeName: string, batchNumber: string): string {
  const combined = tradeName + batchNumber + Date.now().toString()
  let hash = 0
  for (let i = 0; i < combined.length; i++) {
    hash = (hash << 5) - hash + combined.charCodeAt(i)
  }
  const code = Math.abs(hash).toString().slice(0, 12).padEnd(12, "0")
  let sum = 0
  for (let i = 0; i < 12; i++) {
    sum += Number.parseInt(code[i]) * (i % 2 === 0 ? 1 : 3)
  }
  const checkDigit = (10 - (sum % 10)) % 10
  return code + checkDigit
}
