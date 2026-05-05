"use client"

import { useState, useEffect, ReactNode } from "react"
import { motion } from "framer-motion"
import Image from "next/image"
import { Loader2, Lock, Eye, EyeOff } from "lucide-react"

interface LoginGateProps {
  children: ReactNode
}

export default function LoginGate({ children }: LoginGateProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isChecking, setIsChecking] = useState(true)
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    const auth = sessionStorage.getItem("adminAuth")
    if (auth === "true") {
      setIsAuthenticated(true)
    }
    setIsChecking(false)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!password.trim()) return
    setIsLoading(true)
    setError(null)

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      })
      const data = await res.json()

      if (data.success) {
        sessionStorage.setItem("adminAuth", "true")
        setIsAuthenticated(true)
      } else {
        setError("Contraseña incorrecta")
      }
    } catch {
      setError("Error de conexión")
    } finally {
      setIsLoading(false)
    }
  }

  if (isChecking) {
    return (
      <div className="min-h-dvh flex items-center justify-center" style={{ backgroundColor: "#f8fafc" }}>
        <Loader2 className="h-8 w-8 animate-spin" style={{ color: "#0B6B60" }} />
      </div>
    )
  }

  if (isAuthenticated) {
    return <>{children}</>
  }

  return (
    <div className="min-h-dvh flex items-center justify-center p-4" style={{ backgroundColor: "#f8fafc" }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm"
      >
        <div className="flex justify-center mb-6">
          <Image
            src="/images/logo.png"
            alt="Podología Integral"
            width={200}
            height={80}
            className="object-contain"
          />
        </div>

        <div
          className="rounded-2xl p-8 shadow-lg"
          style={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0" }}
        >
          <div className="text-center mb-6">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3"
              style={{ backgroundColor: "rgba(11,107,96,0.1)" }}
            >
              <Lock className="h-5 w-5" style={{ color: "#0B6B60" }} />
            </div>
            <h1 className="text-lg font-bold" style={{ color: "#1e293b" }}>
              Panel de Administración
            </h1>
            <p className="text-sm mt-1" style={{ color: "#64748b" }}>
              Ingresa la contraseña maestra
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Contraseña"
                className="w-full px-4 py-3 rounded-xl text-sm transition-all focus:ring-2 focus:ring-offset-1 outline-none pr-10"
                style={{
                  backgroundColor: "#f8fafc",
                  border: "1.5px solid #e2e8f0",
                  color: "#1e293b",
                }}
                disabled={isLoading}
                autoFocus
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {error && (
              <p className="text-sm text-center" style={{ color: "#E85D5D" }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={!password.trim() || isLoading}
              className="w-full py-3 rounded-xl font-semibold text-sm transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #0B6B60 0%, #08524A 100%)",
                color: "#ffffff",
              }}
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Acceder"}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  )
}
