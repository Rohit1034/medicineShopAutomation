"use client"

import { useState } from "react"
import { MedicineForm } from "./medicine-form"
import { ShelfLabel } from "./shelf-label"

interface Medicine {
  tradeName: string
  genericName: string
  strength: string
  dosageForm: string
  batchNumber: string
  expiryDate: string
  vendorName: string
  unitSellingPrice: number
  purchasePrice: number
  medicineCode?: string
  quantity?: number
}

export function MedicineRegistration() {
  const [medicine, setMedicine] = useState<Medicine | null>(null)
  const [successMessage, setSuccessMessage] = useState("")
  const [errorMessage, setErrorMessage] = useState("")
  const [loading, setLoading] = useState(false)
  const [showStockTab, setShowStockTab] = useState(false)
  const [stockQuantity, setStockQuantity] = useState<number>(0)
  const [stockLoading, setStockLoading] = useState(false)
  const [lastMedicineId, setLastMedicineId] = useState<string>("")

  const handleSubmit = async (formData: Medicine) => {
    setErrorMessage("")
    setSuccessMessage("")
    setLoading(true)

    try {
      const response = await fetch("/api/medicines/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tradeName: formData.tradeName,
          genericName: formData.genericName,
          strength: formData.strength,
          dosageForm: formData.dosageForm,
          batchNumber: formData.batchNumber,
          expiryDate: new Date(formData.expiryDate),
          vendorName: formData.vendorName,
          vendorQuantity: Number.parseInt(formData.vendorQuantity.toString()) || 0,
          unitSellingPrice: Number.parseFloat(formData.unitSellingPrice.toString()),
          purchasePrice: Number.parseFloat(formData.purchasePrice.toString()),
          quantity: 0,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setErrorMessage(data.error || "Failed to register medicine")
        setLoading(false)
        return
      }

      const medicineWithCode = { ...formData, medicineCode: data.medicineCode }
      setMedicine(medicineWithCode)
      setLastMedicineId(data.medicineId)
      setStockQuantity(0)
      setShowStockTab(true)
      setSuccessMessage(`Medicine registered successfully! Code: ${data.medicineCode}`)

      window.dispatchEvent(new Event("medicineRegistered"))
    } catch (error) {
      console.error("[v0] Error registering medicine:", error)
      setErrorMessage("Failed to register medicine. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleAddStock = async () => {
    if (!lastMedicineId || stockQuantity <= 0) {
      setErrorMessage("Please enter a valid stock quantity")
      return
    }

    setStockLoading(true)
    setErrorMessage("")

    try {
      const response = await fetch("/api/medicines/update-stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          medicineId: lastMedicineId,
          quantity: stockQuantity,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setErrorMessage(data.error || "Failed to add stock")
        return
      }

      setSuccessMessage(`Stock updated successfully! Added ${stockQuantity} units.`)
      setStockQuantity(0)
      if (medicine) {
        setMedicine({ ...medicine, quantity: (medicine.quantity || 0) + stockQuantity })
      }

      setTimeout(() => {
        setShowStockTab(false)
      }, 2000)
    } catch (error) {
      console.error("[v0] Error adding stock:", error)
      setErrorMessage("Failed to add stock. Please try again.")
    } finally {
      setStockLoading(false)
    }
  }

  return (
    <div className="min-h-screen overflow-auto bg-background p-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2">
          <div className="space-y-8">
            {/* Registration Tab */}
            <div className="bg-card rounded-2xl p-10 shadow-lg border-2 border-primary/20 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/15 transition-all duration-300">
              <h2 className="text-4xl font-bold gradient-text mb-10">Register New Medicine</h2>

              {successMessage && (
                <div className="mb-8 p-6 bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-secondary rounded-lg">
                  <p className="text-lg text-secondary font-semibold">✓ {successMessage}</p>
                </div>
              )}

              {errorMessage && (
                <div className="mb-8 p-6 bg-gradient-to-r from-red-50 to-rose-50 border-l-4 border-destructive rounded-lg">
                  <p className="text-lg text-destructive font-semibold">✕ {errorMessage}</p>
                </div>
              )}

              <MedicineForm onSubmit={handleSubmit} loading={loading} />
            </div>

            {/* Stock Management Tab */}
            {showStockTab && medicine && (
              <div className="bg-gradient-to-br from-primary/10 to-secondary/10 rounded-2xl p-10 shadow-lg border-2 border-primary/30 transition-all duration-300">
                <h2 className="text-4xl font-bold gradient-text mb-10">Add Stock to Medicine</h2>

                <div className="bg-card rounded-xl p-8 border border-primary/20 mb-8">
                  <div className="grid grid-cols-2 gap-6 mb-8">
                    <div>
                      <p className="text-base text-muted-foreground mb-2">Trade Name</p>
                      <p className="font-bold text-lg text-foreground">{medicine.tradeName}</p>
                    </div>
                    <div>
                      <p className="text-base text-muted-foreground mb-2">Medicine Code</p>
                      <p className="font-bold text-lg text-foreground">{medicine.medicineCode}</p>
                    </div>
                    <div>
                      <p className="text-base text-muted-foreground mb-2">Generic Name</p>
                      <p className="font-bold text-lg text-foreground">{medicine.genericName}</p>
                    </div>
                    <div>
                      <p className="text-base text-muted-foreground mb-2">Strength</p>
                      <p className="font-bold text-lg text-foreground">{medicine.strength}</p>
                    </div>
                    <div>
                      <p className="text-base text-muted-foreground mb-2">Current Stock</p>
                      <p className="font-bold text-lg text-secondary">{medicine.quantity || 0} units</p>
                    </div>
                    <div>
                      <p className="text-base text-muted-foreground mb-2">Selling Price</p>
                      <p className="font-bold text-lg text-foreground">₹{Number(medicine.unitSellingPrice || 0).toFixed(2)}</p>
                    </div>
                  </div>

                  <div className="border-t border-border pt-8">
                    <label className="block text-lg font-bold text-foreground mb-4">Add Stock Quantity</label>
                    <div className="flex gap-4">
                      <input
                        type="number"
                        value={stockQuantity}
                        onChange={(e) => setStockQuantity(Number.parseInt(e.target.value) || 0)}
                        placeholder="Enter quantity"
                        className="flex-1 px-5 py-4 border-2 border-primary/30 rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 font-semibold text-lg"
                        min="1"
                      />
                      <button
                        onClick={handleAddStock}
                        disabled={stockLoading || stockQuantity <= 0}
                        className="bg-gradient-to-r from-secondary to-primary hover:shadow-lg hover:shadow-secondary/25 text-white font-bold py-4 px-10 rounded-lg transition-all duration-300 disabled:opacity-50 text-lg"
                      >
                        {stockLoading ? "Adding..." : "Add Stock"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {medicine && (
          <div>
            <div className="bg-card rounded-2xl p-8 shadow-lg border-2 border-accent/20 hover:border-accent/40 transition-all sticky top-12">
              <h3 className="text-2xl font-bold text-foreground mb-6">Generated Shelf Label</h3>
              <ShelfLabel medicine={medicine} />
              <button
                onClick={() => window.print()}
                className="mt-6 w-full bg-gradient-success hover:shadow-lg text-white font-bold py-3 px-4 rounded-lg transition-all transform hover:scale-105 text-lg"
              >
                Print Label
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
