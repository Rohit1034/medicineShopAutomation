// API Endpoint: POST /api/medicines/check-duplicate
// Checks if a medicine batch already exists

export async function POST(request) {
  try {
    const { tradeName, batchNumber } = await request.json()

    // Query MongoDB for duplicate
    // const existing = await medicinesCollection.findOne({
    //   tradeName: tradeName,
    //   batchNumber: batchNumber
    // });

    return Response.json({
      isDuplicate: false, // Placeholder
      // isDuplicate: !!existing
    })
  } catch (error) {
    return Response.json({ error: "Server error" }, { status: 500 })
  }
}
