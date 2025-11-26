"use client"

import { Menu, X } from "lucide-react"
import { useState } from "react"
import { ThemeToggle } from "./theme-toggle"

interface SidebarProps {
  currentModule: string
  setCurrentModule: (module: "register" | "sales" | "reports" | "inventory" | "dashboard" | "orders") => void
  user?: string
  setUser?: (user: null) => void
}

export function Sidebar({ currentModule, setCurrentModule, user, setUser }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(true)
  const isPharmacist = user === "pharmacist"

  const menuItems = [
    ...(isPharmacist
      ? [
          { id: "register", label: "Register Medicine", icon: "💊" },
          { id: "sales", label: "Process Sale", icon: "🛒" },
          { id: "orders", label: "Order History", icon: "📋" },
        ]
      : [
          { id: "dashboard", label: "Dashboard", icon: "📊" },
          { id: "reports", label: "Reports", icon: "📈" },
          { id: "inventory", label: "Inventory", icon: "📦" },
          { id: "orders", label: "Orders", icon: "📋" },
        ]),
  ]

  return (
    <div className="flex">
      {/* Sidebar */}
      <div
        className={`fixed md:relative z-40 h-screen bg-gradient-to-b from-primary via-secondary to-accent text-white transition-all duration-300 ease-in-out shadow-2xl ${
          isOpen ? "w-64" : "w-20"
        }`}
      >
        {/* Header */}
        <div className="p-4 border-b border-white/20 flex items-center justify-between">
          <button
            onClick={() => setCurrentModule("dashboard")}
            className="flex items-center gap-3 hover:opacity-90 transition-opacity group"
          >
            <div className="w-10 h-10 bg-white text-primary rounded-xl flex items-center justify-center font-bold shadow-lg group-hover:scale-110 transition-transform flex-shrink-0">
              Rx
            </div>
            {isOpen && <h1 className="text-lg font-bold tracking-tight">MediShop</h1>}
          </button>
          <button onClick={() => setIsOpen(!isOpen)} className="p-1 hover:bg-white/20 rounded-lg transition-colors">
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto py-6 px-3">
          <div className="space-y-2">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setCurrentModule(item.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                  currentModule === item.id
                    ? "bg-white text-primary shadow-lg font-semibold"
                    : "hover:bg-white/20 text-white"
                }`}
              >
                <span className="text-xl flex-shrink-0 group-hover:scale-110 transition-transform">{item.icon}</span>
                {isOpen && <span className="text-sm font-medium">{item.label}</span>}
              </button>
            ))}
          </div>
        </nav>

        {/* Footer */}
        <div className="border-t border-white/20 p-3 space-y-2">
          <ThemeToggle />
          <button
            onClick={() => setUser?.(null)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/20 transition-all text-sm font-medium ${
              isOpen ? "" : "justify-center"
            }`}
          >
            <span>🚪</span>
            {isOpen && "Logout"}
          </button>
        </div>
      </div>

      {/* Mobile overlay */}
      {isOpen && <div className="fixed inset-0 bg-black/50 md:hidden z-30" onClick={() => setIsOpen(false)} />}
    </div>
  )
}
