import { MongoClient, ObjectId } from "mongodb"

export async function POST(request) {
  try {
    const { items, subtotal, gstAmount, discount, total, paymentMethod } = await request.json()

    const client = new MongoClient(process.env.MONGODB_URI)
    await client.connect()
    const db = client.db("medicine_shop")
    const salesCollection = db.collection("sales_ledger")
    const medicinesCollection = db.collection("medicines")

    // Create sale record
    const saleId = "SALE-" + Date.now()
    const saleData = {
      saleId,
      medicines: items.map((item) => ({
        medicineId: item.medicineId,
        tradeName: item.tradeName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice,
        expiryDate: item.expiryDate,
      })),
      subtotal,
      gstAmount,
      gstRate: 5,
      discount,
      totalAmount: total,
      paymentMethod,
      saleDate: new Date(),
      receiptPrinted: false,
      createdAt: new Date(),
    }

    const saleResult = await salesCollection.insertOne(saleData)

    console.log("[v0] Sale saved with ID:", saleId)

    // Reduce inventory for each medicine
    for (const item of items) {
      const updateResult = await medicinesCollection.findOneAndUpdate(
        { _id: new ObjectId(item.medicineId) },
        { $inc: { quantity: -item.quantity } },
        { new: true },
      )
      console.log("[v0] Stock reduced for medicine:", item.medicineId, "Remaining:", updateResult.value?.quantity)
    }

    await client.close()

    return Response.json({ success: true, saleId })
  } catch (error) {
    console.error("[v0] Payment processing error:", error)
    return Response.json({ error: error.message }, { status: 500 })
  }
}
