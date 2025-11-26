"use client"

import { useState } from "react"
import { MedicineRegistration } from "@/components/medicine-registration"
import { SalesTransaction } from "@/components/sales-transaction"
import { ReportingDashboard } from "@/components/reporting-dashboard"
import { InventoryManagement } from "@/components/inventory-management"
import { Authentication } from "@/components/authentication"
import { Sidebar } from "@/components/sidebar"
import { OrderHistory } from "@/components/order-history"

type UserRole = "shop_owner" | "pharmacist" | null

export default function Home() {
  const [currentModule, setCurrentModule] = useState<
    "register" | "sales" | "reports" | "inventory" | "dashboard" | "orders"
  >("dashboard")
  const [user, setUser] = useState<UserRole>(null)

  if (!user) {
    return <Authentication onAuthenticate={(userData) => setUser(userData.role)} />
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar currentModule={currentModule} setCurrentModule={setCurrentModule} user={user} setUser={setUser} />

      <main className="flex-1 overflow-auto flex flex-col">
        {currentModule === "register" && <MedicineRegistration />}
        {currentModule === "sales" && <SalesTransaction />}
        {currentModule === "orders" && <OrderHistory />}
        {currentModule === "reports" && <ReportingDashboard />}
        {currentModule === "inventory" && <InventoryManagement />}
        {currentModule === "dashboard" && (
          <div className="flex-1 overflow-auto space-y-12 p-12">
            <div className="gradient-hero rounded-3xl p-16 text-white shadow-2xl overflow-hidden relative">
              <div className="absolute inset-0 opacity-5">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-white rounded-full blur-3xl"></div>
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-white rounded-full blur-3xl"></div>
              </div>
              <div className="relative z-10">
                <h1 className="text-6xl font-bold mb-6 text-balance">Medicine Shop Automation</h1>
                <p className="text-2xl opacity-95 text-balance">
                  Complete pharmacy management system with intelligent analytics
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
              {user === "shop_owner" && (
                <>
                  <button
                    onClick={() => setCurrentModule("reports")}
                    className="group p-10 text-left rounded-2xl border-2 border-border bg-card hover:border-primary transition-all hover:shadow-2xl hover:shadow-primary/25 duration-300"
                  >
                    <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-lg mb-6 group-hover:scale-110 transition-transform flex items-center justify-center text-3xl shadow-md">
                      📊
                    </div>
                    <h2 className="text-3xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                      View Reports
                    </h2>
                    <p className="text-lg text-muted-foreground">Access sales ledger, analytics, and expiry reports</p>
                  </button>
                  <button
                    onClick={() => setCurrentModule("inventory")}
                    className="group p-10 text-left rounded-2xl border-2 border-border bg-card hover:border-accent transition-all hover:shadow-2xl hover:shadow-accent/25 duration-300"
                  >
                    <div className="w-16 h-16 bg-gradient-to-br from-secondary to-accent rounded-lg mb-6 group-hover:scale-110 transition-transform flex items-center justify-center text-3xl shadow-md">
                      📦
                    </div>
                    <h2 className="text-3xl font-bold text-foreground mb-3 group-hover:text-secondary transition-colors">
                      Inventory Management
                    </h2>
                    <p className="text-lg text-muted-foreground">Monitor stock levels and expiry dates</p>
                  </button>
                  <button
                    onClick={() => setCurrentModule("orders")}
                    className="group p-10 text-left rounded-2xl border-2 border-border bg-card hover:border-accent transition-all hover:shadow-2xl hover:shadow-accent/25 duration-300"
                  >
                    <div className="w-16 h-16 bg-gradient-to-br from-accent to-secondary rounded-lg mb-6 group-hover:scale-110 transition-transform flex items-center justify-center text-3xl shadow-md">
                      📋
                    </div>
                    <h2 className="text-3xl font-bold text-foreground mb-3 group-hover:text-accent transition-colors">
                      Order History
                    </h2>
                    <p className="text-lg text-muted-foreground">View and manage order history</p>
                  </button>
                </>
              )}
              {user === "pharmacist" && (
                <>
                  <button
                    onClick={() => setCurrentModule("register")}
                    className="group p-10 text-left rounded-2xl border-2 border-border bg-card hover:border-primary transition-all hover:shadow-2xl hover:shadow-primary/25 duration-300"
                  >
                    <div className="w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-lg mb-6 group-hover:scale-110 transition-transform flex items-center justify-center text-3xl shadow-md">
                      💊
                    </div>
                    <h2 className="text-3xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                      Register Medicine
                    </h2>
                    <p className="text-lg text-muted-foreground">Add medicines to inventory with batch details</p>
                  </button>
                  <button
                    onClick={() => setCurrentModule("sales")}
                    className="group p-10 text-left rounded-2xl border-2 border-border bg-card hover:border-accent transition-all hover:shadow-2xl hover:shadow-accent/25 duration-300"
                  >
                    <div className="w-16 h-16 bg-gradient-to-br from-accent to-secondary rounded-lg mb-6 group-hover:scale-110 transition-transform flex items-center justify-center text-3xl shadow-md">
                      🛒
                    </div>
                    <h2 className="text-3xl font-bold text-foreground mb-3 group-hover:text-accent transition-colors">
                      Process Sale
                    </h2>
                    <p className="text-lg text-muted-foreground">Handle transactions and generate receipts</p>
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
