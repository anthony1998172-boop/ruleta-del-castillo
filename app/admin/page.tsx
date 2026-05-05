"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { BarChart3, Users, Gift, AlertTriangle, Crown, Loader2 } from "lucide-react"

interface DashboardData {
  girosHoy: number
  nuevosLeads: number
  premioTop: { nombre: string; count: number }
  alertasStock: { id: number; nombre: string; stockDisponible: number }[]
  totalParticipantes: number
  totalVips: number
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/admin/dashboard")
        const json = await res.json()
        setData(json)
      } catch (err) {
        console.error("Error loading dashboard:", err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin" style={{ color: "#0B6B60" }} />
      </div>
    )
  }

  if (!data) return <p>Error cargando datos</p>

  const stats = [
    {
      label: "Giros Hoy",
      value: data.girosHoy,
      icon: BarChart3,
      color: "#0B6B60",
      bg: "rgba(11,107,96,0.08)",
    },
    {
      label: "Nuevos Leads",
      value: data.nuevosLeads,
      icon: Users,
      color: "#00BFA6",
      bg: "rgba(0,191,166,0.08)",
    },
    {
      label: "Total Participantes",
      value: data.totalParticipantes,
      icon: Users,
      color: "#6366F1",
      bg: "rgba(99,102,241,0.08)",
    },
    {
      label: "Clientes VIP",
      value: data.totalVips,
      icon: Crown,
      color: "#D4A844",
      bg: "rgba(212,168,68,0.08)",
    },
  ]

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold" style={{ color: "#1e293b" }}>
          Dashboard
        </h1>
        <p className="text-sm" style={{ color: "#64748b" }}>
          Resumen de la campaña Mes de Mamá
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="rounded-xl p-5 shadow-sm"
            style={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0" }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#94a3b8" }}>
                {stat.label}
              </span>
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: stat.bg }}
              >
                <stat.icon className="h-4 w-4" style={{ color: stat.color }} />
              </div>
            </div>
            <p className="text-3xl font-bold" style={{ color: "#1e293b" }}>
              {stat.value}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Prize Top + Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Most awarded prize */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="rounded-xl p-5 shadow-sm"
          style={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0" }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Gift className="h-4 w-4" style={{ color: "#0B6B60" }} />
            <h3 className="text-sm font-semibold" style={{ color: "#1e293b" }}>
              Premio más Entregado
            </h3>
          </div>
          <p className="text-lg font-bold" style={{ color: "#0B6B60" }}>
            {data.premioTop.nombre}
          </p>
          <p className="text-sm mt-1" style={{ color: "#64748b" }}>
            Entregado {data.premioTop.count} veces
          </p>
        </motion.div>

        {/* Stock Alerts */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="rounded-xl p-5 shadow-sm"
          style={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0" }}
        >
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="h-4 w-4" style={{ color: "#F59E0B" }} />
            <h3 className="text-sm font-semibold" style={{ color: "#1e293b" }}>
              Alertas de Stock
            </h3>
          </div>
          {data.alertasStock.length === 0 ? (
            <p className="text-sm" style={{ color: "#64748b" }}>
              ✅ Todo en orden. Sin alertas.
            </p>
          ) : (
            <div className="space-y-2">
              {data.alertasStock.map((alert) => (
                <div
                  key={alert.id}
                  className="flex items-center justify-between rounded-lg p-3"
                  style={{ backgroundColor: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.15)" }}
                >
                  <span className="text-sm" style={{ color: "#92400e" }}>
                    ⚠️ {alert.nombre}
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: "rgba(245,158,11,0.15)", color: "#92400e" }}>
                    Quedan {alert.stockDisponible}
                  </span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
