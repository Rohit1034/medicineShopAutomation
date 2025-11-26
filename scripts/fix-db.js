import { MongoClient } from "mongodb"

const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/medicine_shop"

async function fixDatabase() {
  const client = new MongoClient(mongoUri)
  try {
    await client.connect()
    console.log("Connected to MongoDB")

    const db = client.db("medicine_shop")
    const medicinesCollection = db.collection("medicines")

    // List all indexes
    console.log("\n=== Current Indexes ===")
    const indexes = await medicinesCollection.listIndexes().toArray()
    console.log(indexes)

    // Drop problematic indexes
    for (const index of indexes) {
      if (index.name !== "_id_") {
        try {
          await medicinesCollection.dropIndex(index.name)
          console.log(`✓ Dropped index: ${index.name}`)
        } catch (e) {
          console.log(`✗ Could not drop ${index.name}:`, e.message)
        }
      }
    }

    // Drop all documents to start fresh
    const deleteResult = await medicinesCollection.deleteMany({})
    console.log(`\n✓ Deleted ${deleteResult.deletedCount} existing medicines`)

    // Create proper indexes
    await medicinesCollection.createIndex({ medicineCode: 1 }, { unique: true, sparse: true })
    console.log("✓ Created medicineCode unique index")

    await medicinesCollection.createIndex({ batchNumber: 1 }, { unique: true })
    console.log("✓ Created batchNumber unique index")

    console.log("\n=== Database Fixed Successfully ===")
  } catch (error) {
    console.error("Error:", error)
  } finally {
    await client.close()
  }
}

fixDatabase()
