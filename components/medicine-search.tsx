"use client"

import type React from "react"
import { useState, useEffect } from "react"

interface Medicine {
  medicineId: string
  tradeName: string
  genericName: string
  strength: string
  dosageForm: string
  quantity: number
  expiryDate: string
  unitPrice: number
}

interface MedicineSearchProps {
  onAddToCart: (medicine: any) => void
  refreshTrigger?: number
}

export function MedicineSearch({ onAddToCart, refreshTrigger }: MedicineSearchProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [barcodeInput, setBarcodeInput] = useState("")
  const [searchResults, setSearchResults] = useState<Medicine[]>([])
  const [allMedicines, setAllMedicines] = useState<Medicine[]>([])
  const [loading, setLoading] = useState(true)
  const [hoveredMedicineId, setHoveredMedicineId] = useState<string | null>(null)

  const fetchMedicines = async () => {
    try {
      const response = await fetch("/api/medicines/list")
      const result = await response.json()

      if (result.success && result.data) {
        setAllMedicines(result.data)
        setSearchResults(result.data)
      }
    } catch (error) {
      console.error("[v0] Error fetching medicines:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMedicines()
  }, [])

  // Refresh medicines when refreshTrigger changes (after payment)
  useEffect(() => {
    if (refreshTrigger !== undefined && refreshTrigger > 0) {
      fetchMedicines()
    }
  }, [refreshTrigger])

  const handleSearch = (term: string) => {
    setSearchTerm(term)
    if (term.trim()) {
      const results = allMedicines.filter(
        (med) =>
          med.tradeName.toLowerCase().includes(term.toLowerCase()) ||
          med.genericName.toLowerCase().includes(term.toLowerCase()) ||
          med.strength.toLowerCase().includes(term.toLowerCase()),
      )
      setSearchResults(results)
    } else {
      setSearchResults(allMedicines)
    }
  }

  const handleBarcodeSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && barcodeInput) {
      // Simulate barcode scanning - find first medicine
      const found = allMedicines[0] || null
      if (found) {
        onAddToCart(found)
      }
      setBarcodeInput("")
    }
  }

  const handleSelectMedicine = (medicine: Medicine) => {
    onAddToCart(medicine)
    setSearchTerm("")
    setSearchResults(allMedicines)
  }

  const isNearExpiry = (expiryDate: string) => {
    const expiry = new Date(expiryDate)
    const today = new Date()
    const daysUntilExpiry = Math.floor((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return daysUntilExpiry <= 30 && daysUntilExpiry >= 0
  }

  const isExpired = (expiryDate: string) => {
    return new Date(expiryDate) < new Date()
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <p className="text-color-text-muted">Loading medicines...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Barcode Scanner */}
      <div>
        <label className="block text-sm font-semibold text-color-text mb-3">Barcode Scanner</label>
        <input
          type="text"
          value={barcodeInput}
          onChange={(e) => setBarcodeInput(e.target.value)}
          onKeyPress={handleBarcodeSearch}
          className="w-full px-4 py-3 border-2 border-color-primary rounded-lg focus:outline-none focus:border-color-primary focus:ring-2 focus:ring-color-primary focus:ring-opacity-20 transition-all"
          placeholder="Scan or enter barcode (press Enter)"
        />
      </div>

      {/* Search by Name */}
      <div>
        <label className="block text-sm font-semibold text-color-text mb-3">Search by Name/Generic</label>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => handleSearch(e.target.value)}
          className="w-full px-4 py-3 border-2 border-color-border rounded-lg focus:outline-none focus:border-color-primary focus:ring-2 focus:ring-color-primary focus:ring-opacity-20 transition-all"
          placeholder="Type medicine name..."
        />
      </div>

      {/* Results */}
      <div className="space-y-3">
        <h3 className="font-semibold text-color-text text-lg">Available Medicines ({searchResults.length})</h3>
        <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
          {searchResults.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-color-text-muted">No medicines found</p>
            </div>
          ) : (
            searchResults.map((medicine) => (
              <div
                key={medicine.medicineId}
                onMouseEnter={() => setHoveredMedicineId(medicine.medicineId)}
                onMouseLeave={() => setHoveredMedicineId(null)}
                onClick={() => handleSelectMedicine(medicine)}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all transform ${
                  hoveredMedicineId === medicine.medicineId
                    ? "border-color-primary bg-gradient-to-r from-color-primary/10 to-color-secondary/10 shadow-lg scale-105"
                    : "border-color-border hover:border-color-primary bg-color-bg-secondary"
                }`}
              >
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1">
                    <h4 className="font-bold text-color-text text-base">{medicine.tradeName}</h4>
                    <p className="text-sm text-color-text-muted mt-1">{medicine.genericName}</p>
                    <div className="flex gap-2 mt-3 text-xs">
                      <span className="bg-color-primary/10 text-color-primary px-3 py-1 rounded-full font-medium">
                        {medicine.strength}
                      </span>
                      <span className="bg-color-secondary/10 text-color-secondary px-3 py-1 rounded-full font-medium">
                        {medicine.dosageForm}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-color-primary">₹{medicine.unitPrice.toFixed(2)}</div>
                    <div
                      className={`text-sm font-medium mt-1 ${medicine.quantity > 10 ? "text-color-success" : "text-color-warning"}`}
                    >
                      Stock: {medicine.quantity}
                    </div>
                    {isExpired(medicine.expiryDate) && (
                      <div className="text-xs bg-red-500 text-white px-3 py-1 rounded-full mt-2 font-semibold">
                        EXPIRED
                      </div>
                    )}
                    {isNearExpiry(medicine.expiryDate) && !isExpired(medicine.expiryDate) && (
                      <div className="text-xs bg-yellow-500 text-white px-3 py-1 rounded-full mt-2 font-semibold">
                        EXPIRING
                      </div>
                    )}
                  </div>
                </div>

                {hoveredMedicineId === medicine.medicineId && (
                  <div className="mt-4 pt-4 border-t border-color-primary/20 flex items-center justify-between">
                    <span className="text-color-primary font-semibold text-sm">Click to add to cart</span>
                    <div className="text-color-primary text-xl">+</div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
