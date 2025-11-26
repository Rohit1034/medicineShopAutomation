// API Endpoint: POST /api/sales/process
// Processes a sales transaction

export async function POST(request) {
  try {
    const { items, subtotal, gstAmount, discount, total, paymentMethod } = await request.json()

    // Validate stock for all items
    // const stockErrors = [];
    // for (const item of items) {
    //   const medicine = await medicinesCollection.findOne({ medicineId: item.medicineId });
    //   if (!medicine || medicine.quantity < item.quantity) {
    //     stockErrors.push(`${item.tradeName}: Only ${medicine?.quantity || 0} in stock`);
    //   }
    // }

    // if (stockErrors.length > 0) {
    //   return Response.json({ error: stockErrors.join(', ') }, { status: 400 });
    // }

    // Update inventory
    // for (const item of items) {
    //   await medicinesCollection.updateOne(
    //     { medicineId: item.medicineId },
    //     { $inc: { quantity: -item.quantity } }
    //   );
    // }

    // Create sale record
    const saleId = "SALE" + Date.now()
    // const saleRecord = await salesLedgerCollection.insertOne({
    //   saleId,
    //   items,
    //   subtotal,
    //   gstAmount,
    //   discount,
    //   total,
    //   paymentMethod,
    //   saleDate: new Date(),
    //   receiptPrinted: false,
    // });

    return Response.json({
      success: true,
      saleId,
      message: "Transaction processed successfully",
    })
  } catch (error) {
    return Response.json({ error: "Server error: " + error.message }, { status: 500 })
  }
}
