"use client"

import { useState, useEffect } from "react"

interface InventoryItem {
  medicineId: string
  tradeName: string
  genericName: string
  strength: string
  batchNumber: string
  quantity: number
  unitPrice: number
  expiryDate: string
  vendor: string
}

export function InventoryManagement() {
  const [medicines, setMedicines] = useState<InventoryItem[]>([])
  const [filterByExpiry, setFilterByExpiry] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchMedicines = async () => {
      try {
        const response = await fetch("/api/medicines/list")
        const result = await response.json()

        if (result.success && result.data) {
          const mappedMedicines = result.data.map((med: any) => ({
            medicineId: med.medicineId,
            tradeName: med.tradeName,
            genericName: med.genericName,
            strength: med.strength,
            batchNumber: med.batchNumber,
            quantity: med.quantity,
            unitPrice: med.unitPrice,
            expiryDate: med.expiryDate,
            vendor: med.vendorName || "Unknown",
          }))
          setMedicines(mappedMedicines)
        }
      } catch (error) {
        console.error("[v0] Error fetching medicines:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchMedicines()

    // Listen for medicine registration events
    const handleMedicineRegistered = () => {
      fetchMedicines()
    }

    window.addEventListener("medicineRegistered", handleMedicineRegistered)
    return () => window.removeEventListener("medicineRegistered", handleMedicineRegistered)
  }, [])

  const getStockStatus = (quantity: number) => {
    if (quantity <= 10) return { status: "Low Stock", color: "text-color-error", bg: "bg-red-50" }
    if (quantity <= 50) return { status: "Adequate", color: "text-color-warning", bg: "bg-yellow-50" }
    return { status: "Healthy", color: "text-color-success", bg: "bg-green-50" }
  }

  const isNearExpiry = (expiryDate: string) => {
    const expiry = new Date(expiryDate)
    const today = new Date()
    const daysUntilExpiry = Math.floor((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return daysUntilExpiry <= 30
  }

  const filteredMedicines = filterByExpiry ? medicines.filter((med) => isNearExpiry(med.expiryDate)) : medicines

  return (
    <div className="space-y-6">
      <div className="bg-color-bg rounded-lg p-6 shadow-sm border border-color-border">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-color-text">Inventory Stock</h2>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={filterByExpiry}
              onChange={(e) => setFilterByExpiry(e.target.checked)}
              className="w-4 h-4 rounded border-color-border"
              disabled={loading}
            />
            <span className="text-sm font-medium text-color-text">Show near-expiry only</span>
          </label>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-color-text-muted">Loading medicines from database...</p>
          </div>
        ) : medicines.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-color-text-muted">No medicines found. Register a new medicine to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-color-border">
                <th className="text-left py-3 px-4 font-semibold text-color-text">Medicine</th>
                <th className="text-left py-3 px-4 font-semibold text-color-text">Batch</th>
                <th className="text-center py-3 px-4 font-semibold text-color-text">Quantity</th>
                <th className="text-right py-3 px-4 font-semibold text-color-text">Unit Price</th>
                <th className="text-center py-3 px-4 font-semibold text-color-text">Status</th>
                <th className="text-center py-3 px-4 font-semibold text-color-text">Expiry</th>
              </tr>
            </thead>
            <tbody>
              {filteredMedicines.map((med) => {
                const { status, color, bg } = getStockStatus(med.quantity)
                const expiryDate = new Date(med.expiryDate)
                return (
                  <tr key={med.medicineId} className="border-b border-color-border hover:bg-color-bg-secondary">
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-semibold text-color-text">{med.tradeName}</p>
                        <p className="text-xs text-color-text-muted">{med.genericName}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-color-text-muted text-xs">{med.batchNumber}</td>
                    <td className="py-3 px-4 text-center font-bold text-color-text">{med.quantity}</td>
                    <td className="py-3 px-4 text-right text-color-primary font-semibold">
                      ₹{med.unitPrice.toFixed(2)}
                    </td>
                    <td className="py-3 px-4">
                      <div className={`px-3 py-1 rounded-full text-xs font-semibold text-center ${bg} ${color}`}>
                        {status}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div
                        className={
                          isNearExpiry(med.expiryDate) ? "text-color-warning font-semibold" : "text-color-text"
                        }
                      >
                        {expiryDate.toLocaleDateString("en-IN")}
                      </div>
                      {isNearExpiry(med.expiryDate) && <p className="text-xs text-color-warning">⚠ Expiring soon</p>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
            </div>
        )}
      </div>
    </div>
  )
}
