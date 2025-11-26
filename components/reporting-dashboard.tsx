"use client"

import { useState, useEffect } from "react"

interface SaleData {
  saleId: string
  saleDate: Date
  items: number
  total: number
  paymentMethod: string
}

interface InventoryAlert {
  tradeName: string
  strength: string
  daysUntilExpiry: number
  quantity: number
  unitPrice: number
}

export function ReportingDashboard() {
  const [salesData, setSalesData] = useState<SaleData[]>([])
  const [expiryAlerts, setExpiryAlerts] = useState<InventoryAlert[]>([])
  const [filter, setFilter] = useState<"today" | "week" | "month" | "all">("today")
  const [totalRevenue, setTotalRevenue] = useState(0)
  const [totalTransactions, setTotalTransactions] = useState(0)

  useEffect(() => {
    // Simulate fetching sales data
    const mockSalesData: SaleData[] = [
      {
        saleId: "SALE20240115001",
        saleDate: new Date("2024-01-15T10:30:00"),
        items: 5,
        total: 1250.5,
        paymentMethod: "cash",
      },
      {
        saleId: "SALE20240115002",
        saleDate: new Date("2024-01-15T11:45:00"),
        items: 3,
        total: 875.0,
        paymentMethod: "card",
      },
      {
        saleId: "SALE20240115003",
        saleDate: new Date("2024-01-15T14:20:00"),
        items: 7,
        total: 2150.75,
        paymentMethod: "upi",
      },
    ]

    const mockExpiryAlerts: InventoryAlert[] = [
      {
        tradeName: "Aspirin",
        strength: "500mg",
        daysUntilExpiry: 15,
        quantity: 45,
        unitPrice: 5.5,
      },
      {
        tradeName: "Amoxicillin",
        strength: "250mg",
        daysUntilExpiry: 8,
        quantity: 30,
        unitPrice: 12.0,
      },
      {
        tradeName: "Metformin",
        strength: "500mg",
        daysUntilExpiry: 3,
        quantity: 12,
        unitPrice: 8.5,
      },
    ]

    setSalesData(mockSalesData)
    setExpiryAlerts(mockExpiryAlerts)

    const revenue = mockSalesData.reduce((sum, sale) => sum + sale.total, 0)
    setTotalRevenue(revenue)
    setTotalTransactions(mockSalesData.length)
  }, [filter])

  const getFilteredData = () => {
    const now = new Date()
    return salesData.filter((sale) => {
      const saleDate = new Date(sale.saleDate)
      if (filter === "today") {
        return saleDate.toDateString() === now.toDateString()
      } else if (filter === "week") {
        const weekAgo = new Date(now.setDate(now.getDate() - 7))
        return saleDate >= weekAgo
      } else if (filter === "month") {
        const monthAgo = new Date(now.setMonth(now.getMonth() - 1))
        return saleDate >= monthAgo
      }
      return true
    })
  }

  const filteredSales = getFilteredData()

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-color-bg rounded-lg p-6 shadow-sm border border-color-border">
          <p className="text-color-text-muted text-sm mb-2">Total Revenue</p>
          <p className="text-3xl font-bold text-color-accent">₹{totalRevenue.toFixed(2)}</p>
          <p className="text-xs text-color-text-muted mt-2">Today's sales</p>
        </div>

        <div className="bg-color-bg rounded-lg p-6 shadow-sm border border-color-border">
          <p className="text-color-text-muted text-sm mb-2">Transactions</p>
          <p className="text-3xl font-bold text-color-primary">{totalTransactions}</p>
          <p className="text-xs text-color-text-muted mt-2">Today's count</p>
        </div>

        <div className="bg-color-bg rounded-lg p-6 shadow-sm border border-color-border">
          <p className="text-color-text-muted text-sm mb-2">Expiry Alerts</p>
          <p className="text-3xl font-bold text-color-warning">{expiryAlerts.length}</p>
          <p className="text-xs text-color-text-muted mt-2">Within 30 days</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sales Ledger */}
        <div className="lg:col-span-2 bg-color-bg rounded-lg p-6 shadow-sm border border-color-border">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-color-text">Sales Ledger</h2>
            <div className="flex gap-2">
              {(["today", "week", "month", "all"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                    filter === f
                      ? "bg-color-accent text-white"
                      : "bg-color-bg-secondary text-color-text hover:bg-color-border"
                  }`}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-color-border">
                  <th className="text-left py-3 px-4 font-semibold text-color-text">Sale ID</th>
                  <th className="text-left py-3 px-4 font-semibold text-color-text">Date & Time</th>
                  <th className="text-center py-3 px-4 font-semibold text-color-text">Items</th>
                  <th className="text-right py-3 px-4 font-semibold text-color-text">Amount</th>
                  <th className="text-center py-3 px-4 font-semibold text-color-text">Method</th>
                </tr>
              </thead>
              <tbody>
                {filteredSales.map((sale) => (
                  <tr
                    key={sale.saleId}
                    className="border-b border-color-border hover:bg-color-bg-secondary transition-colors"
                  >
                    <td className="py-3 px-4 font-mono text-xs text-color-accent">{sale.saleId}</td>
                    <td className="py-3 px-4 text-color-text">{new Date(sale.saleDate).toLocaleString("en-IN")}</td>
                    <td className="py-3 px-4 text-center text-color-text">{sale.items}</td>
                    <td className="py-3 px-4 text-right font-bold text-color-primary">₹{sale.total.toFixed(2)}</td>
                    <td className="py-3 px-4 text-center">
                      <span className="px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-700">
                        {sale.paymentMethod.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Expiry Alerts */}
        <div className="bg-color-bg rounded-lg p-6 shadow-sm border border-color-border">
          <h2 className="text-xl font-bold text-color-text mb-4">Expiry Alerts</h2>
          <div className="space-y-3">
            {expiryAlerts.length === 0 ? (
              <p className="text-color-text-muted">No expiry alerts</p>
            ) : (
              expiryAlerts.map((alert, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-lg border-l-4 ${
                    alert.daysUntilExpiry <= 7 ? "bg-red-50 border-color-error" : "bg-yellow-50 border-color-warning"
                  }`}
                >
                  <p className="font-semibold text-color-text">{alert.tradeName}</p>
                  <p className="text-xs text-color-text-muted mb-2">{alert.strength}</p>
                  <div className="flex justify-between text-xs">
                    <span className={alert.daysUntilExpiry <= 7 ? "text-color-error" : "text-color-warning"}>
                      {alert.daysUntilExpiry} days
                    </span>
                    <span className="text-color-text-muted">{alert.quantity} in stock</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
