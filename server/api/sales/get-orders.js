import { connectDB } from "@/server/config/database"
import { SalesLedger } from "@/server/models/SalesLedger"

export async function GET() {
  try {
    await connectDB()

    const orders = await SalesLedger.find().sort({ saleDate: -1 }).lean()

    return Response.json({ orders })
  } catch (error) {
    console.error("[v0] Failed to fetch orders:", error)
    return Response.json({ error: error.message }, { status: 500 })
  }
}
