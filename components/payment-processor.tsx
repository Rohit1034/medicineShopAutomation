"use client"

import { useState } from "react"
import type { CartItem } from "./sales-transaction"

interface PaymentProcessorProps {
  items: CartItem[]
  currentStep: string
  onCheckout: () => void
  onPayment: (data: any) => void
  onBack: () => void
}

export function PaymentProcessor({ items, currentStep, onCheckout, onPayment, onBack }: PaymentProcessorProps) {
  const [discount, setDiscount] = useState(0)
  const [paymentMethod, setPaymentMethod] = useState("cash")
  const [isProcessing, setIsProcessing] = useState(false)

  const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0)
  const gstRate = 5
  const gstAmount = (subtotal * gstRate) / 100
  const total = subtotal + gstAmount - discount

  const handlePaymentClick = async () => {
    setIsProcessing(true)
    try {
      const response = await fetch("/api/sales/process-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          subtotal,
          gstAmount,
          discount,
          total,
          paymentMethod,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        onPayment({
          subtotal,
          gstAmount,
          discount,
          total,
          paymentMethod,
          items,
          saleId: data.saleId,
        })
        alert("✅ Payment successful! Stock has been updated in the database.")
      } else {
        const errorData = await response.json()
        alert(`❌ Payment failed: ${errorData.error}`)
      }
    } catch (error) {
      console.error("[v0] Payment error:", error)
      alert("❌ Payment processing failed. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="bg-gradient-to-b from-primary/5 to-secondary/5 rounded-xl p-6 shadow-sm border-2 border-gradient-to-r from-primary to-secondary sticky top-8">
      <h3 className="text-xl font-bold text-foreground mb-6">Order Summary</h3>

      <div className="space-y-4 mb-6 pb-6 border-b border-border">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Items: {items.length}</span>
          <span className="font-semibold text-foreground">{items.length} × Medicine</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="font-semibold text-foreground">₹{subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-accent">
          <span className="text-muted-foreground">GST ({gstRate}%)</span>
          <span className="font-semibold">₹{gstAmount.toFixed(2)}</span>
        </div>
      </div>

      <div className="mb-6 pb-6 border-b border-border">
        <label className="block text-sm font-medium text-foreground mb-2">Discount (₹)</label>
        <input
          type="number"
          value={discount}
          onChange={(e) => setDiscount(Number.parseFloat(e.target.value) || 0)}
          className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          min="0"
          max={subtotal}
        />
      </div>

      <div className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg p-4 mb-6 border border-primary/20">
        <div className="flex justify-between items-center">
          <span className="text-lg font-bold text-foreground">Total</span>
          <span className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            ₹{total.toFixed(2)}
          </span>
        </div>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-foreground mb-2">Payment Method</label>
        <select
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
          className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        >
          <option value="cash">Cash</option>
          <option value="card">Card</option>
          <option value="digital">Digital Payment</option>
          <option value="upi">UPI</option>
        </select>
      </div>

      {currentStep === "search" && items.length > 0 && (
        <button
          onClick={onCheckout}
          className="w-full bg-gradient-to-r from-primary to-secondary hover:shadow-lg hover:shadow-primary/25 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300"
        >
          Proceed to Review
        </button>
      )}

      {currentStep === "review" && (
        <div className="space-y-3">
          <button
            onClick={handlePaymentClick}
            disabled={isProcessing}
            className="w-full bg-gradient-to-r from-primary to-secondary hover:shadow-lg hover:shadow-primary/25 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 disabled:opacity-50"
          >
            {isProcessing ? "Processing Payment..." : "Payment Done"}
          </button>
          <button
            onClick={onBack}
            className="w-full border-2 border-primary text-primary font-bold py-3 px-4 rounded-lg hover:bg-primary/5 transition-colors"
          >
            Back to Search
          </button>
        </div>
      )}
    </div>
  )
}
