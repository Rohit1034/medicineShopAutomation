"use client"

import { ThemeToggle } from "./theme-toggle"

interface NavigationProps {
  currentModule: string
  setCurrentModule: (module: "register" | "sales" | "reports" | "inventory" | "dashboard" | "orders") => void
  user?: string
  setUser?: (user: null) => void
}

export function Navigation({ currentModule, setCurrentModule, user, setUser }: NavigationProps) {
  const isPharmacist = user === "pharmacist"

  return (
    <nav className="bg-gradient-to-r from-primary via-secondary to-accent text-white shadow-lg">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <button
          onClick={() => setCurrentModule("dashboard")}
          className="flex items-center gap-3 hover:opacity-80 transition-opacity group"
        >
          <div className="w-10 h-10 bg-white text-primary rounded-xl flex items-center justify-center font-bold shadow-lg group-hover:scale-110 transition-transform">
            Rx
          </div>
          <h1 className="text-2xl font-bold tracking-tight">MediShop Pro</h1>
        </button>

        <div className="flex gap-2 items-center">
          {isPharmacist && (
            <>
              <button
                onClick={() => setCurrentModule("register")}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  currentModule === "register" ? "bg-white text-primary shadow-lg" : "hover:bg-white/20"
                }`}
              >
                Register
              </button>
              <button
                onClick={() => setCurrentModule("sales")}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  currentModule === "sales" ? "bg-white text-primary shadow-lg" : "hover:bg-white/20"
                }`}
              >
                Sales
              </button>
              <button
                onClick={() => setCurrentModule("orders")}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  currentModule === "orders" ? "bg-white text-primary shadow-lg" : "hover:bg-white/20"
                }`}
              >
                Orders
              </button>
            </>
          )}

          {user === "shop_owner" && (
            <>
              <button
                onClick={() => setCurrentModule("reports")}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  currentModule === "reports" ? "bg-white text-primary shadow-lg" : "hover:bg-white/20"
                }`}
              >
                Reports
              </button>
              <button
                onClick={() => setCurrentModule("inventory")}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  currentModule === "inventory" ? "bg-white text-primary shadow-lg" : "hover:bg-white/20"
                }`}
              >
                Inventory
              </button>
            </>
          )}

          <ThemeToggle />

          <button
            onClick={() => setUser?.(null)}
            className="px-4 py-2 rounded-lg hover:bg-white/20 transition-all text-sm font-semibold"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  )
}
