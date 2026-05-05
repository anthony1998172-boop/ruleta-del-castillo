"use client"

import { useEffect, useState } from "react"
import { Loader2, Gift } from "lucide-react"
import { toast } from "sonner"

interface Participante {
  dni: string
  nombre: string
  celular: string | null
  tipo: string
  intentos: number
  createdAt: string
}

export default function AdminParticipantesPage() {
  const [participantes, setParticipantes] = useState<Participante[]>([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    try {
      const res = await fetch("/api/admin/participantes")
      setParticipantes(await res.json())
    } catch { toast.error("Error cargando") }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const addIntento = async (dni: string) => {
    try {
      const res = await fetch("/api/admin/participantes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dni, action: "ADD_INTENTO" }),
      })
      if (res.ok) { toast.success("+1 intento agregado"); load() }
      else toast.error("Error")
    } catch { toast.error("Error de conexión") }
  }

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin" style={{ color: "#0B6B60" }} /></div>

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold" style={{ color: "#1e293b" }}>🌱 Participantes</h1>
        <p className="text-sm" style={{ color: "#64748b" }}>Todos los jugadores registrados</p>
      </div>
      <div className="rounded-xl shadow-sm overflow-hidden" style={{ backgroundColor: "#fff", border: "1px solid #e2e8f0" }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ backgroundColor: "#f8fafc" }}>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: "#64748b" }}>DNI</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: "#64748b" }}>Nombre</th>
                <th className="text-center px-4 py-3 font-semibold" style={{ color: "#64748b" }}>Tipo</th>
                <th className="text-center px-4 py-3 font-semibold" style={{ color: "#64748b" }}>Intentos</th>
                <th className="text-center px-4 py-3 font-semibold" style={{ color: "#64748b" }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {participantes.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center" style={{ color: "#94a3b8" }}>Sin participantes</td></tr>
              ) : participantes.map((p) => (
                <tr key={p.dni} className="border-t" style={{ borderColor: "#f1f5f9" }}>
                  <td className="px-4 py-3 font-mono font-medium" style={{ color: "#1e293b" }}>{p.dni}</td>
                  <td className="px-4 py-3" style={{ color: "#1e293b" }}>{p.nombre}</td>
                  <td className="px-4 py-3 text-center">
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold" style={{
                      backgroundColor: p.tipo === "VIP" ? "rgba(212,168,68,0.1)" : "rgba(0,191,166,0.1)",
                      color: p.tipo === "VIP" ? "#92400e" : "#047857",
                    }}>
                      {p.tipo === "VIP" ? "👑 VIP" : "🌱 Nuevo"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center font-semibold" style={{
                    color: p.intentos > 0 ? "#0B6B60" : "#E85D5D",
                  }}>{p.intentos}</td>
                  <td className="px-4 py-3 text-center">
                    <button onClick={() => addIntento(p.dni)} className="flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer mx-auto" style={{ backgroundColor: "rgba(0,191,166,0.08)", color: "#047857" }}>
                      <Gift className="h-3 w-3" /> +1 Intento
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
