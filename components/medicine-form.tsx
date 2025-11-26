"use client"

import type React from "react"

import { useState, useEffect } from "react"

interface MedicineFormProps {
  onSubmit: (data: any) => void
  loading?: boolean
}

const DOSAGE_FORMS = ["Tablet", "Capsule", "Syrup", "Injection", "Ointment", "Cream", "Powder", "Drops"]

interface Vendor {
  vendorId: string
  vendorName: string
  vendorEmail: string
}

export function MedicineForm({ onSubmit, loading = false }: MedicineFormProps) {
  const [formData, setFormData] = useState({
    tradeName: "",
    genericName: "",
    strength: "",
    dosageForm: "",
    batchNumber: "",
    expiryDate: "",
    vendorName: "",
    vendorQuantity: "",
    unitSellingPrice: "",
    purchasePrice: "",
  })

  const [vendors, setVendors] = useState<Vendor[]>([])
  const [vendorsLoading, setVendorsLoading] = useState(true)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    const fetchVendors = async () => {
      try {
        const response = await fetch("/api/vendors/list")
        const result = await response.json()

        if (result.success && result.data) {
          setVendors(result.data)
        }
      } catch (error) {
        console.error("[v0] Error fetching vendors:", error)
      } finally {
        setVendorsLoading(false)
      }
    }

    fetchVendors()

    // Listen for vendor registration events
    const handleVendorRegistered = () => {
      fetchVendors()
    }

    window.addEventListener("vendorRegistered", handleVendorRegistered)
    return () => window.removeEventListener("vendorRegistered", handleVendorRegistered)
  }, [])

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.tradeName.trim()) newErrors.tradeName = "Trade name is required"
    if (!formData.genericName.trim()) newErrors.genericName = "Generic name is required"
    if (!formData.strength.trim()) newErrors.strength = "Strength is required"
    if (!formData.dosageForm) newErrors.dosageForm = "Dosage form is required"
    if (!formData.batchNumber.trim()) newErrors.batchNumber = "Batch number is required"
    if (!formData.expiryDate) newErrors.expiryDate = "Expiry date is required"
    if (!formData.vendorName) newErrors.vendorName = "Vendor is required"
    if (!formData.vendorQuantity || Number.parseInt(formData.vendorQuantity) <= 0) {
      newErrors.vendorQuantity = "Valid vendor quantity is required"
    }
    if (!formData.unitSellingPrice || Number.parseFloat(formData.unitSellingPrice) <= 0) {
      newErrors.unitSellingPrice = "Valid selling price is required"
    }
    if (!formData.purchasePrice || Number.parseFloat(formData.purchasePrice) <= 0) {
      newErrors.purchasePrice = "Valid purchase price is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }))
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validateForm()) {
      onSubmit(formData)
      setFormData({
        tradeName: "",
        genericName: "",
        strength: "",
        dosageForm: "",
        batchNumber: "",
        expiryDate: "",
        vendorName: "",
        vendorQuantity: "",
        unitSellingPrice: "",
        purchasePrice: "",
      })
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Trade Name *</label>
          <input
            type="text"
            name="tradeName"
            value={formData.tradeName}
            onChange={handleChange}
            disabled={loading}
            className="w-full px-4 py-2 border-2 border-border rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 bg-background text-foreground transition-all disabled:opacity-50"
            placeholder="e.g., Aspirin"
          />
          {errors.tradeName && <p className="text-destructive text-sm mt-1">{errors.tradeName}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Generic Name *</label>
          <input
            type="text"
            name="genericName"
            value={formData.genericName}
            onChange={handleChange}
            disabled={loading}
            className="w-full px-4 py-2 border-2 border-border rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 bg-background text-foreground transition-all disabled:opacity-50"
            placeholder="e.g., Acetylsalicylic Acid"
          />
          {errors.genericName && <p className="text-destructive text-sm mt-1">{errors.genericName}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Strength *</label>
          <input
            type="text"
            name="strength"
            value={formData.strength}
            onChange={handleChange}
            disabled={loading}
            className="w-full px-4 py-2 border-2 border-border rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 bg-background text-foreground transition-all disabled:opacity-50"
            placeholder="e.g., 500mg"
          />
          {errors.strength && <p className="text-destructive text-sm mt-1">{errors.strength}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Dosage Form *</label>
          <select
            name="dosageForm"
            value={formData.dosageForm}
            onChange={handleChange}
            disabled={loading}
            className="w-full px-4 py-2 border-2 border-border rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 bg-background text-foreground transition-all disabled:opacity-50"
          >
            <option value="">Select dosage form</option>
            {DOSAGE_FORMS.map((form) => (
              <option key={form} value={form}>
                {form}
              </option>
            ))}
          </select>
          {errors.dosageForm && <p className="text-destructive text-sm mt-1">{errors.dosageForm}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Batch Number *</label>
          <input
            type="text"
            name="batchNumber"
            value={formData.batchNumber}
            onChange={handleChange}
            disabled={loading}
            className="w-full px-4 py-2 border-2 border-border rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 bg-background text-foreground transition-all disabled:opacity-50"
            placeholder="e.g., BTN2024001"
          />
          {errors.batchNumber && <p className="text-destructive text-sm mt-1">{errors.batchNumber}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Expiry Date *</label>
          <input
            type="date"
            name="expiryDate"
            value={formData.expiryDate}
            onChange={handleChange}
            disabled={loading}
            className="w-full px-4 py-2 border-2 border-border rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 bg-background text-foreground transition-all disabled:opacity-50"
          />
          {errors.expiryDate && <p className="text-destructive text-sm mt-1">{errors.expiryDate}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Vendor *</label>
          <select
            name="vendorName"
            value={formData.vendorName}
            onChange={handleChange}
            disabled={loading || vendorsLoading}
            className="w-full px-4 py-2 border-2 border-border rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 bg-background text-foreground transition-all disabled:opacity-50"
          >
            <option value="">
              {vendorsLoading ? "Loading vendors..." : "Select vendor"}
            </option>
            {vendors.length === 0 && !vendorsLoading && (
              <option value="" disabled>
                No vendors registered
              </option>
            )}
            {vendors.map((vendor) => (
              <option key={vendor.vendorId} value={vendor.vendorName}>
                {vendor.vendorName}
              </option>
            ))}
          </select>
          {errors.vendorName && <p className="text-destructive text-sm mt-1">{errors.vendorName}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Quantity from Vendor *</label>
          <input
            type="number"
            name="vendorQuantity"
            value={formData.vendorQuantity}
            onChange={handleChange}
            disabled={loading}
            className="w-full px-4 py-2 border-2 border-border rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 bg-background text-foreground transition-all disabled:opacity-50"
            placeholder="e.g., 100"
            min="1"
          />
          {errors.vendorQuantity && <p className="text-destructive text-sm mt-1">{errors.vendorQuantity}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Unit Selling Price (₹) *</label>
          <input
            type="number"
            name="unitSellingPrice"
            value={formData.unitSellingPrice}
            onChange={handleChange}
            disabled={loading}
            step="0.01"
            className="w-full px-4 py-2 border-2 border-border rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 bg-background text-foreground transition-all disabled:opacity-50"
            placeholder="0.00"
          />
          {errors.unitSellingPrice && <p className="text-destructive text-sm mt-1">{errors.unitSellingPrice}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Purchase Price (₹) *</label>
          <input
            type="number"
            name="purchasePrice"
            value={formData.purchasePrice}
            onChange={handleChange}
            disabled={loading}
            step="0.01"
            className="w-full px-4 py-2 border-2 border-border rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 bg-background text-foreground transition-all disabled:opacity-50"
            placeholder="0.00"
          />
          {errors.purchasePrice && <p className="text-destructive text-sm mt-1">{errors.purchasePrice}</p>}
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-gradient-to-r from-primary to-secondary hover:shadow-lg hover:shadow-primary/25 text-white font-bold py-3 px-4 rounded-lg transition-all transform hover:scale-105 duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? "Registering..." : "Register Medicine"}
      </button>
    </form>
  )
}
