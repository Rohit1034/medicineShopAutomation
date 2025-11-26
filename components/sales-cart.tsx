"use client"

import type { CartItem } from "./sales-transaction"

interface SalesCartProps {
  items: CartItem[]
  onQuantityChange: (medicineId: string, quantity: number) => void
  onRemoveItem: (medicineId: string) => void
}

export function SalesCart({ items, onQuantityChange, onRemoveItem }: SalesCartProps) {
  const isNearExpiry = (expiryDate: string) => {
    const expiry = new Date(expiryDate)
    const today = new Date()
    const daysUntilExpiry = Math.floor((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return daysUntilExpiry <= 30 && daysUntilExpiry >= 0
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-color-text-muted">No items in cart</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {items.map((item, idx) => (
        <div key={idx} className="border border-color-border rounded-lg p-4 space-y-3">
          <div className="flex justify-between items-start">
            <div>
              <h4 className="font-bold text-color-text">{item.tradeName}</h4>
              <p className="text-sm text-color-text-muted">
                {item.genericName} - {item.strength}
              </p>
            </div>
            <button
              onClick={() => onRemoveItem(item.medicineId)}
              className="text-color-error hover:text-color-error font-bold"
            >
              ✕
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 border border-color-border rounded-lg p-1">
              <button
                onClick={() => onQuantityChange(item.medicineId, item.quantity - 1)}
                className="w-8 h-8 flex items-center justify-center hover:bg-color-bg-secondary rounded"
              >
                −
              </button>
              <input
                type="number"
                value={item.quantity}
                onChange={(e) => onQuantityChange(item.medicineId, Number.parseInt(e.target.value) || 1)}
                className="w-12 text-center border-0 focus:outline-none"
                min="1"
              />
              <button
                onClick={() => onQuantityChange(item.medicineId, item.quantity + 1)}
                className="w-8 h-8 flex items-center justify-center hover:bg-color-bg-secondary rounded"
              >
                +
              </button>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-color-accent">₹{item.totalPrice.toFixed(2)}</div>
              <div className="text-xs text-color-text-muted">@ ₹{item.unitPrice.toFixed(2)}</div>
            </div>
          </div>

          {isNearExpiry(item.expiryDate) && (
            <div className="bg-yellow-50 border border-color-warning text-color-warning text-xs p-2 rounded">
              ⚠ Expires: {new Date(item.expiryDate).toLocaleDateString("en-IN")}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
