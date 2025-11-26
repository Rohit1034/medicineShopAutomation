export async function GET(request: Request) {
  try {
    // Import MongoDB client
    const { MongoClient } = await import("mongodb")
    const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/medicine_shop"
    const client = new MongoClient(mongoUri)

    try {
      await client.connect()
      const db = client.db("medicine_shop")
      const vendorsCollection = db.collection("vendors")

      // Default vendors
      const defaultVendors = [
        {
          vendorId: "default_A",
          vendorName: "Vendor A",
          vendorEmail: "vendorA@example.com",
          vendorPhone: "",
          vendorAddress: "",
          vendorCity: "",
          vendorState: "",
        },
        {
          vendorId: "default_B",
          vendorName: "Vendor B",
          vendorEmail: "vendorB@example.com",
          vendorPhone: "",
          vendorAddress: "",
          vendorCity: "",
          vendorState: "",
        },
        {
          vendorId: "default_C",
          vendorName: "Vendor C",
          vendorEmail: "vendorC@example.com",
          vendorPhone: "",
          vendorAddress: "",
          vendorCity: "",
          vendorState: "",
        },
        {
          vendorId: "default_D",
          vendorName: "Vendor D",
          vendorEmail: "vendorD@example.com",
          vendorPhone: "",
          vendorAddress: "",
          vendorCity: "",
          vendorState: "",
        },
      ]

      // Fetch all vendors from database
      const dbVendors = await vendorsCollection
        .find({})
        .map((doc: any) => ({
          vendorId: doc._id.toString(),
          vendorName: doc.vendorName,
          vendorEmail: doc.vendorEmail,
          vendorPhone: doc.vendorPhone || "",
          vendorAddress: doc.vendorAddress || "",
          vendorCity: doc.vendorCity || "",
          vendorState: doc.vendorState || "",
        }))
        .toArray()

      // Combine default vendors with database vendors
      const allVendors = [...defaultVendors, ...dbVendors]

      return Response.json({
        success: true,
        data: allVendors,
      })
    } finally {
      await client.close()
    }
  } catch (error) {
    console.error("[API] Error fetching vendors:", error)
    return Response.json(
      { error: "Failed to fetch vendors" },
      { status: 500 }
    )
  }
}
