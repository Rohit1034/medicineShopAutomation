"use client"

import { useEffect, useState } from "react"

interface Order {
  _id?: string
  saleId: string
  medicines: Array<{
    tradeName: string
    quantity: number
    unitPrice: number
    totalPrice: number
  }>
  subtotal: number
  gstAmount: number
  discount: number
  totalAmount: number
  paymentMethod: string
  saleDate: string
}

export function OrderHistory() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  useEffect(() => {
    fetchOrders()
    const interval = setInterval(fetchOrders, 2000)
    return () => clearInterval(interval)
  }, [])

  const fetchOrders = async () => {
    try {
      const response = await fetch("/api/sales/get-orders")
      if (response.ok) {
        const data = await response.json()
        const fetchedOrders = data.orders || []
        setOrders(fetchedOrders)
        console.log("[v0] Orders fetched:", fetchedOrders.length)
        if (fetchedOrders.length > 0 && !selectedOrder) {
          setSelectedOrder(fetchedOrders[0])
        }
      }
    } catch (error) {
      console.error("[v0] Failed to fetch orders:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-muted-foreground">Loading orders...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="gradient-hero rounded-2xl p-8 text-white shadow-lg">
        <h1 className="text-3xl font-bold mb-2">Order History</h1>
        <p className="text-white/80">Complete transaction records and summaries ({orders.length} orders)</p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-card rounded-xl p-12 text-center border border-border">
          <p className="text-muted-foreground text-lg">No orders found. Complete a sale to see order history.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h2 className="font-bold text-foreground mb-4">Transactions</h2>
            {orders.map((order) => (
              <div
                key={order._id || order.saleId}
                onClick={() => setSelectedOrder(order)}
                className={`bg-card rounded-lg p-6 border-2 cursor-pointer transition-all hover:shadow-lg ${
                  selectedOrder?._id === order._id || selectedOrder?.saleId === order.saleId
                    ? "border-primary shadow-lg shadow-primary/25"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-foreground">{order.saleId}</h3>
                    <p className="text-sm text-muted-foreground">{new Date(order.saleDate).toLocaleString("en-IN")}</p>
                  </div>
                  <span className="bg-gradient-to-r from-primary to-secondary text-white px-3 py-1 rounded-full text-sm font-semibold">
                    ₹{Number(order.totalAmount || 0).toFixed(2)}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">Items: {order.medicines.length}</p>
              </div>
            ))}
          </div>

          {selectedOrder && (
            <div className="bg-card rounded-lg p-6 border-2 border-primary shadow-lg shadow-primary/25">
              <h2 className="text-2xl font-bold text-foreground mb-6">Order Details</h2>

              <div className="space-y-4 mb-6 pb-6 border-b border-border">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Order ID:</span>
                  <span className="font-semibold text-foreground">{selectedOrder.saleId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Date:</span>
                  <span className="font-semibold text-foreground">
                    {new Date(selectedOrder.saleDate).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Payment Method:</span>
                  <span className="font-semibold text-foreground capitalize">{selectedOrder.paymentMethod}</span>
                </div>
              </div>

              <div className="space-y-3 mb-6 pb-6 border-b border-border">
                <h3 className="font-bold text-foreground">Medicines</h3>
                {selectedOrder.medicines.map((medicine, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <div>
                      <p className="font-semibold text-foreground">{medicine.tradeName}</p>
                      <p className="text-xs text-muted-foreground">
                        {medicine.quantity} × ₹{Number(medicine.unitPrice || 0).toFixed(2)}
                      </p>
                    </div>
                    <p className="font-semibold text-foreground">₹{Number(medicine.totalPrice || 0).toFixed(2)}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-2 mb-6 pb-6 border-b border-border">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal:</span>
                  <span className="font-semibold text-foreground">₹{Number(selectedOrder.subtotal || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-accent">
                  <span className="text-muted-foreground">GST (5%):</span>
                  <span className="font-semibold">₹{Number(selectedOrder.gstAmount || 0).toFixed(2)}</span>
                </div>
                {Number(selectedOrder.discount || 0) > 0 && (
                  <div className="flex justify-between text-warning">
                    <span className="text-muted-foreground">Discount:</span>
                    <span className="font-semibold">-₹{Number(selectedOrder.discount || 0).toFixed(2)}</span>
                  </div>
                )}
              </div>

              <div className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg p-4 border border-primary/20">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-foreground">Total</span>
                  <span className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    ₹{Number(selectedOrder.totalAmount || 0).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
