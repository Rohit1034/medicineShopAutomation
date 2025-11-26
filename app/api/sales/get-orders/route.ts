export async function GET(request: Request) {
  try {
    // Try to fetch from MongoDB first
    try {
      const { MongoClient } = await import("mongodb")
      const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/medicine_shop"
      const client = new MongoClient(mongoUri)

      try {
        await client.connect()
        const db = client.db("medicine_shop")
        const salesCollection = db.collection("sales_ledger")

        const orders = await salesCollection
          .find({})
          .sort({ createdAt: -1 })
          .map((doc: any) => ({
            saleId: doc.saleId,
            medicines: doc.medicines,
            subtotal: doc.subtotal,
            gstAmount: doc.gstAmount,
            gstRate: doc.gstRate,
            discount: doc.discount,
            totalAmount: doc.totalAmount,
            paymentMethod: doc.paymentMethod,
            saleDate: doc.saleDate,
            createdAt: doc.createdAt,
          }))
          .toArray()

        return Response.json({ orders })
      } finally {
        await client.close()
      }
    } catch (mongoErr) {
      console.error("[API] MongoDB fetch failed, falling back to file:", mongoErr)
    }

    // Fallback: Read persisted order history from server/data/sales.json
    try {
      const fs = await import("fs")
      const path = await import("path")
      const filePath = path.join(process.cwd(), "server", "data", "sales.json")

      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, "utf8")
        const orders = JSON.parse(raw || "[]")
        return Response.json({ orders })
      }
    } catch (fsErr) {
      console.error("[API] Error reading persisted orders from file:", fsErr)
    }

    // Fallback: empty list
    return Response.json({ orders: [] })
  } catch (error) {
    console.error("[API] Error fetching orders:", error)
    return Response.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    )
  }
}
