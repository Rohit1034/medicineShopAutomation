export async function POST(request: Request) {
  try {
    // Import MongoDB client
    const { MongoClient } = await import("mongodb")
    const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/medicine_shop"
    const client = new MongoClient(mongoUri)

    try {
      await client.connect()
      const db = client.db("medicine_shop")
      const medicinesCollection = db.collection("medicines")

      // Drop the old problematic indexes
      try {
        const indexes = await medicinesCollection.listIndexes().toArray()
        console.log("[API] Current indexes:", indexes)

        // Drop codeEAN13 index if it exists
        for (const index of indexes) {
          if (index.key.codeEAN13) {
            await medicinesCollection.dropIndex("codeEAN13_1")
            console.log("[API] Dropped codeEAN13 index")
          }
        }

        // Create new index on medicineCode
        await medicinesCollection.createIndex({ medicineCode: 1 }, { unique: true, sparse: true })
        console.log("[API] Created medicineCode index")
      } catch (indexError) {
        console.error("[API] Index error:", indexError)
      }

      return Response.json({
        success: true,
        message: "Database cleanup completed",
      })
    } finally {
      await client.close()
    }
  } catch (error) {
    console.error("[API] Error during cleanup:", error)
    return Response.json(
      { error: `Cleanup error: ${error instanceof Error ? error.message : "Unknown error"}` },
      { status: 500 }
    )
  }
}
