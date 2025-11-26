export async function POST(request: Request) {
  try {
    const { items, subtotal, gstAmount, discount, total, paymentMethod } =
      await request.json()

    if (!items || items.length === 0) {
      return Response.json(
        { error: "No items in the transaction" },
        { status: 400 }
      )
    }

    const saleId = "SALE" + Date.now()
    const saleRecord = {
      saleId,
      medicines: items.map((it: any) => ({
        medicineId: it.medicineId,
        tradeName: it.tradeName,
        quantity: it.quantity,
        unitPrice: it.unitPrice,
        totalPrice: it.totalPrice,
        expiryDate: it.expiryDate,
      })),
      subtotal,
      gstAmount,
      gstRate: 5,
      discount,
      totalAmount: total,
      paymentMethod,
      saleDate: new Date().toISOString(),
      receiptPrinted: false,
      createdAt: new Date().toISOString(),
    }

    try {
      const { MongoClient, ObjectId } = await import("mongodb")
      const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/medicine_shop"
      const client = new MongoClient(mongoUri)

      try {
        await client.connect()
        const db = client.db("medicine_shop")
        const salesCollection = db.collection("sales_ledger")
        const medicinesCollection = db.collection("medicines")

        await salesCollection.insertOne({
          ...saleRecord,
          createdAt: new Date(),
        })

        for (const item of items) {
          const updateResult = await medicinesCollection.updateOne(
            { _id: new ObjectId(item.medicineId) },
            { $inc: { quantity: -item.quantity } }
          )
          
          if (updateResult.matchedCount === 0) {
            throw new Error(`Medicine with ID ${item.medicineId} not found`)
          }
          
          console.log(`[API] Updated stock for medicine ${item.medicineId}, reduced by ${item.quantity}`)
        }
      } finally {
        await client.close()
      }
    } catch (mongoErr) {
      console.error("[API] Failed to persist sale to MongoDB:", mongoErr)
      return Response.json(
        { error: `Database error: ${mongoErr instanceof Error ? mongoErr.message : "Unknown error"}` },
        { status: 500 }
      )
    }

    try {
      const fs = await import("fs")
      const path = await import("path")
      const dataDir = path.join(process.cwd(), "server", "data")
      const filePath = path.join(dataDir, "sales.json")

      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true })
      }

      let existing: any[] = []
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, "utf8")
        try {
          existing = JSON.parse(raw || "[]")
        } catch (e) {
          existing = []
        }
      }

      existing.unshift(saleRecord)
      fs.writeFileSync(filePath, JSON.stringify(existing, null, 2), "utf8")
    } catch (fsErr) {
      console.error("[API] Failed to persist sale to file:", fsErr)
    }

    return Response.json({
      success: true,
      saleId,
      message: "Transaction processed successfully",
    })
  } catch (error) {
    console.error("[API] Error processing sale:", error)
    return Response.json(
      { error: "Server error" },
      { status: 500 }
    )
  }
}
