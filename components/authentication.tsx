"use client"

import type React from "react"

import { useState } from "react"

interface AuthProps {
  onAuthenticate: (user: { email: string; role: "shop_owner" | "pharmacist" }) => void
}

export function Authentication({ onAuthenticate }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [mobile, setMobile] = useState("")
  const [name, setName] = useState("")
  const [role, setRole] = useState<"shop_owner" | "pharmacist">("pharmacist")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      if (isLogin) {
        // Login
        if (!email.includes("@") || password.length < 6) {
          setError("Invalid email or password (min 6 chars)")
          setLoading(false)
          return
        }

        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, role }),
        })

        const data = await response.json()

        if (!response.ok) {
          setError(data.error || "Login failed")
          setLoading(false)
          return
        }

        // Store token and user info
        localStorage.setItem("auth_token", data.token)
        localStorage.setItem("user", JSON.stringify(data.user))

        onAuthenticate({ email: data.user.email, role: data.user.role })
      } else {
        // Register
        if (!email.includes("@") || password.length < 6 || !mobile || !name) {
          setError("All fields are required (password min 6 chars)")
          setLoading(false)
          return
        }

        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, mobile, role, name }),
        })

        const data = await response.json()

        if (!response.ok) {
          setError(data.error || "Registration failed")
          setLoading(false)
          return
        }

        // Auto-login after registration
        setError("")
        setEmail("")
        setPassword("")
        setMobile("")
        setName("")
        
        // Show success and switch to login
        setIsLogin(true)
        setError("")
      }
    } catch (err) {
      setError("Connection error: " + String(err).slice(0, 50))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-secondary/5 pointer-events-none" />
      
      <div className="w-full max-w-md relative z-10">
        {/* Gradient Hero Section */}
        <div className="gradient-hero rounded-t-3xl p-12 text-white shadow-2xl overflow-hidden relative mb-0">
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-white rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-white rounded-full blur-3xl"></div>
          </div>
          <div className="relative z-10 text-center">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center font-bold text-2xl mx-auto mb-4 border border-white/30">
              💊
            </div>
            <h1 className="text-4xl font-bold mb-2">MediShop Pro</h1>
            <p className="text-lg text-white/90">Pharmacy Management System</p>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-card rounded-b-3xl shadow-2xl p-8 border-2 border-t-0 border-primary/10 hover:border-primary/20 transition-all">
          {/* Toggle Buttons */}
          <div className="flex gap-2 mb-6 bg-muted/50 p-1 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setIsLogin(true)
                setError("")
              }}
              className={`flex-1 py-2 px-3 rounded-md font-medium transition-all ${
                isLogin
                  ? "bg-gradient-to-r from-primary to-secondary text-white"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setIsLogin(false)
                setError("")
              }}
              className={`flex-1 py-2 px-3 rounded-md font-medium transition-all ${
                !isLogin
                  ? "bg-gradient-to-r from-primary to-secondary text-white"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-destructive/10 border-l-4 border-destructive rounded-lg p-4 text-destructive text-sm font-medium flex items-center gap-2">
                <span>⚠</span>
                {error}
              </div>
            )}

            {!isLogin && (
              <div>
                <label className="block text-sm font-semibold text-foreground mb-3">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-border rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all bg-background"
                  placeholder="Your full name"
                  required={!isLogin}
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-foreground mb-3">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border-2 border-border rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all bg-background"
                placeholder="owner@medishop.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-3">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border-2 border-border rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all bg-background"
                placeholder="••••••••"
                required
              />
            </div>

            {!isLogin && (
              <div>
                <label className="block text-sm font-semibold text-foreground mb-3">Mobile Number</label>
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-border rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all bg-background"
                  placeholder="+91 98765 43210"
                  required={!isLogin}
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-foreground mb-3">Register As</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as "shop_owner" | "pharmacist")}
                className="w-full px-4 py-3 border-2 border-border rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all bg-background"
              >
                <option value="pharmacist">Pharmacist</option>
                <option value="shop_owner">Shop Owner</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-primary to-secondary hover:shadow-lg hover:shadow-primary/25 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-[1.02] active:scale-95 disabled:opacity-50"
            >
              {loading ? (isLogin ? "Logging in..." : "Creating account...") : isLogin ? "Sign In" : "Create Account"}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-border">
            <p className="text-center text-muted-foreground text-xs">
              {isLogin ? (
                <>
                  <span className="font-semibold text-foreground">Demo:</span> Use any email and password (min 6 characters)
                </>
              ) : (
                <>
                  <span className="font-semibold text-foreground">New user?</span> Fill all fields to create your account
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
