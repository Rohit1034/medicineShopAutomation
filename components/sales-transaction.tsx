"use client"

import { useState } from "react"
import { MedicineSearch } from "./medicine-search"
import { SalesCart } from "./sales-cart"
import { PaymentProcessor } from "./payment-processor"

export interface CartItem {
  medicineId: string
  tradeName: string
  genericName: string
  strength: string
  expiryDate: string
  quantity: number
  unitPrice: number
  totalPrice: number
}

export function SalesTransaction() {
  const [cart, setCart] = useState<CartItem[]>([])
  const [currentStep, setCurrentStep] = useState<"search" | "review" | "payment">("search")
  const [receipt, setReceipt] = useState(null)
  const [refreshMedicines, setRefreshMedicines] = useState(0)

  const handleAddToCart = (medicine: any) => {
    setCart((prev) => {
      const existingItem = prev.find((item) => item.medicineId === medicine.medicineId)
      if (existingItem) {
        return prev.map((item) =>
          item.medicineId === medicine.medicineId
            ? { ...item, quantity: item.quantity + 1, totalPrice: (item.quantity + 1) * item.unitPrice }
            : item,
        )
      }
      return [...prev, { ...medicine, quantity: 1, totalPrice: medicine.unitPrice }]
    })
  }

  const handleQuantityChange = (medicineId: string, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) return prev.filter((item) => item.medicineId !== medicineId)
      return prev.map((item) => (item.medicineId === medicineId ? { ...item, quantity, totalPrice: quantity * item.unitPrice } : item))
    })
  }

  const handleRemoveItem = (medicineId: string) => {
    setCart(cart.filter((item) => item.medicineId !== medicineId))
  }

  const handleCheckout = () => {
    if (cart.length === 0) return
    setCurrentStep("review")
  }

  const handlePayment = async (paymentData: any) => {
    // Fetch current stock for each item to show before/after
    const itemsWithStock = await Promise.all(
      cart.map(async (item) => {
        try {
          const response = await fetch(`/api/medicines/list?id=${item.medicineId}`)
          const data = await response.json()
          const currentMedicine = data.medicines?.[0]
          return {
            ...item,
            stockBefore: currentMedicine?.quantity || 0,
            stockAfter: Math.max(0, (currentMedicine?.quantity || 0) - item.quantity),
          }
        } catch {
          return {
            ...item,
            stockBefore: 0,
            stockAfter: 0,
          }
        }
      })
    )

    // Generate receipt
    const receiptData = {
      saleId: paymentData.saleId || "SALE" + Date.now(),
      date: new Date().toLocaleString("en-IN"),
      items: itemsWithStock,
      subtotal: paymentData.subtotal,
      gstAmount: paymentData.gstAmount,
      discount: paymentData.discount,
      total: paymentData.total,
      paymentMethod: paymentData.paymentMethod,
    }
    setReceipt(receiptData)
    setCurrentStep("payment")
    
    // Trigger medicine list refresh after payment success
    setRefreshMedicines(prev => prev + 1)
  }

  const handleNewTransaction = () => {
    setCart([])
    setCurrentStep("search")
    setReceipt(null)
  }

  if (receipt) {
    return (
      <div className="bg-color-bg rounded-lg p-8 shadow-sm border border-color-border">
        <Receipt
          receiptData={receipt}
          onNewTransaction={handleNewTransaction}
          onBackToProcess={() => {
            setReceipt(null)
            setCurrentStep("review")
          }}
        />
      </div>
    )
  }

  return (
    <div className="min-h-screen overflow-auto bg-background p-12">
      <div className="space-y-10">
        {/* Progress Indicator */}
        <div className="flex justify-between items-center">
          {["Search", "Review", "Payment"].map((step, idx) => (
            <div key={step} className="flex items-center flex-1">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${
                  (idx === 0 && currentStep === "search") ||
                  (idx === 1 && (currentStep === "review" || currentStep === "payment")) ||
                  (idx === 2 && currentStep === "payment")
                    ? "bg-gradient-to-r from-primary to-secondary text-white"
                    : "bg-border text-muted-foreground"
                }`}
              >
                {step.charAt(0)}
              </div>
              <div
                className={`flex-1 h-1 mx-3 ${
                  idx < 2 && currentStep !== "search" ? "bg-gradient-to-r from-primary to-secondary" : "bg-border"
                }`}
              />
            </div>
          ))}
          <div className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg bg-border text-muted-foreground">
            ✓
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2">
            {currentStep === "search" && (
              <div className="space-y-8">
                <div className="bg-card rounded-2xl p-10 shadow-lg border-2 border-primary/20 hover:border-primary/40 transition-all">
                  <h2 className="text-4xl font-bold text-foreground mb-8">Search Medicines</h2>
                  <MedicineSearch onAddToCart={handleAddToCart} refreshTrigger={refreshMedicines} />
                </div>
              </div>
            )}

            {currentStep === "review" && (
              <div className="bg-card rounded-2xl p-10 shadow-lg border-2 border-primary/20 hover:border-primary/40 transition-all">
                <h2 className="text-4xl font-bold text-foreground mb-8">Review Order</h2>
                <SalesCart items={cart} onQuantityChange={handleQuantityChange} onRemoveItem={handleRemoveItem} />
              </div>
            )}
          </div>

          <div>
            <PaymentProcessor
              items={cart}
              currentStep={currentStep}
              onCheckout={handleCheckout}
              onPayment={handlePayment}
              onBack={() => setCurrentStep("search")}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

interface ReceiptProps {
  receiptData: any
  onNewTransaction: () => void
  onBackToProcess?: () => void
}

function Receipt({ receiptData, onNewTransaction }: ReceiptProps) {
  return (
    <div className="max-w-md mx-auto space-y-6">
      <div className="bg-color-bg border-2 border-color-primary p-6 rounded-lg text-center space-y-4 print:p-4">
        <div className="text-2xl font-bold text-color-primary">MediShop Pro</div>
        <div className="text-sm text-color-text-muted border-b border-color-border pb-4">
          Receipt #{receiptData.saleId}
        </div>

        <div className="text-left space-y-2 border-b border-color-border pb-4">
          <div className="text-xs text-color-text-muted">{receiptData.date}</div>
          {receiptData.items.map((item: any, idx: number) => (
            <div key={idx} className="flex justify-between text-sm">
              <div>
                <div className="font-semibold">{item.tradeName}</div>
                <div className="text-xs text-color-text-muted">
                  {item.quantity} x ₹{item.unitPrice.toFixed(2)}
                </div>
              </div>
              <div className="font-semibold">₹{item.totalPrice.toFixed(2)}</div>
            </div>
          ))}
        </div>

        <div className="bg-color-success/10 border border-color-success rounded-lg p-3 my-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-color-success font-semibold">✅ Stock Updated in Database</span>
          </div>
          <div className="text-xs text-color-text-muted space-y-1">
            {receiptData.items.map((item, idx) => (
              <div key={idx}>
                {item.medicineName}: {item.stockBefore} → {item.stockAfter} (sold: {item.quantity})
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2 text-sm border-b border-color-border pb-4">
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span>₹{receiptData.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-color-success">
            <span>GST (5%):</span>
            <span>₹{receiptData.gstAmount.toFixed(2)}</span>
          </div>
          {receiptData.discount > 0 && (
            <div className="flex justify-between text-color-accent">
              <span>Discount:</span>
              <span>-₹{receiptData.discount.toFixed(2)}</span>
            </div>
          )}
        </div>

        <div className="flex justify-between text-lg font-bold text-color-primary">
          <span>Total:</span>
          <span>₹{receiptData.total.toFixed(2)}</span>
        </div>

        <div className="text-xs text-color-text-muted">Payment: {receiptData.paymentMethod}</div>

        <div className="pt-4 space-y-2">
          <p className="text-xs text-color-text-muted">Thank you for your purchase!</p>
          <button
            onClick={() => window.print()}
            className="w-full bg-color-primary text-white py-2 px-4 rounded-lg text-sm font-semibold hover:bg-color-primary-light transition-colors"
          >
            Print Receipt
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <button
          onClick={onNewTransaction}
          className="w-full bg-color-accent hover:bg-color-accent-dark text-white font-bold py-3 px-4 rounded-lg transition-colors"
        >
          Start New Transaction
        </button>
        <button
          onClick={() => onBackToProcess && onBackToProcess()}
          className="w-full border-2 border-primary text-primary font-bold py-3 px-4 rounded-lg hover:bg-primary/5 transition-colors"
        >
          Back to Process Sale
        </button>
      </div>
    </div>
  )
}
