// API Endpoint: GET /api/sales/ledger
// Retrieves sales transactions for reporting

export async function GET(request) {
  try {
    // Query MongoDB for sales records
    // const sales = await salesLedgerCollection.find({}).sort({ saleDate: -1 }).toArray();

    // Mock data
    const sales = [
      {
        saleId: "SALE20240115001",
        saleDate: new Date("2024-01-15"),
        items: 5,
        total: 1250.5,
        paymentMethod: "cash",
      },
      {
        saleId: "SALE20240115002",
        saleDate: new Date("2024-01-15"),
        items: 3,
        total: 875.0,
        paymentMethod: "card",
      },
    ]

    return Response.json({ sales, count: sales.length })
  } catch (error) {
    return Response.json({ error: "Server error" }, { status: 500 })
  }
}
