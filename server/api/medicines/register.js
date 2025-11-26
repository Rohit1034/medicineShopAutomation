// API Endpoint: POST /api/medicines/register
// Registers a new medicine with EAN-13 code generation and saves to MongoDB

import { MongoClient } from "mongodb"

export async function POST(request) {
  try {
    const data = await request.json()

    // Validation
    if (!data.tradeName || !data.genericName || !data.batchNumber) {
      return Response.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Connect to MongoDB
    const client = new MongoClient(process.env.MONGODB_URI)
    await client.connect()
    const db = client.db("medicine_shop")
    const medicinesCollection = db.collection("medicines")

    const existingMedicine = await medicinesCollection.findOne({
      tradeName: data.tradeName,
      batchNumber: data.batchNumber,
    })

    if (existingMedicine) {
      await client.close()
      return Response.json({ error: "Duplicate medicine batch exists" }, { status: 409 })
    }

    // Generate EAN-13 code
    const medicineCode = generateEAN13(data.tradeName, data.batchNumber)

    const result = await medicinesCollection.insertOne({
      tradeName: data.tradeName,
      genericName: data.genericName,
      strength: data.strength,
      dosageForm: data.dosageForm,
      batchNumber: data.batchNumber,
      expiryDate: new Date(data.expiryDate),
      vendorName: data.vendorName,
      vendorQuantity: data.vendorQuantity || 0,
      unitSellingPrice: data.unitSellingPrice,
      purchasePrice: data.purchasePrice,
      quantity: 0,
      medicineCode,
      createdAt: new Date(),
    })

    await client.close()

    console.log("[v0] Medicine registered successfully:", medicineCode)

    return Response.json({
      success: true,
      medicineCode,
      medicineId: result.insertedId.toString(),
      message: "Medicine registered successfully",
    })
  } catch (error) {
    console.error("[v0] Error registering medicine:", error)
    return Response.json({ error: "Server error: " + error.message }, { status: 500 })
  }
}

function generateEAN13(tradeName, batchNumber) {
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
