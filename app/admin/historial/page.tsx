"use client"

import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

interface Interaccion {
  id: number
  fecha: string
  dni: string
  nombre: string
  premioNombre: string
  codigoCupon: string
  estadoCupon: string
}

const ESTADO_STYLES: Record<string, { bg: string; color: string; label: string }> = {
  GENERADO: { bg: "rgba(245,158,11,0.1)", color: "#92400e", label: "🟡 Generado" },
  RECLAMADO_WA: { bg: "rgba(52,211,153,0.1)", color: "#047857", label: "🟢 Reclamado WA" },
  CANJEADO: { bg: "rgba(232,93,93,0.1)", color: "#991b1b", label: "🔴 Canjeado" },
}

export default function AdminHistorialPage() {
  const [historial, setHistorial] = useState<Interaccion[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  const load = async () => {
    try {
      const res = await fetch("/api/admin/historial")
      setHistorial(await res.json())
    } catch { toast.error("Error cargando") }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const updateEstado = async (id: number, estadoCupon: string) => {
    try {
      const res = await fetch("/api/admin/historial", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, estadoCupon }),
      })
      if (res.ok) { toast.success("Estado actualizado"); load() }
      else toast.error("Error")
    } catch { toast.error("Error de conexión") }
  }

  const filtered = historial.filter((h) =>
    h.codigoCupon.toLowerCase().includes(search.toLowerCase()) ||
    h.dni.includes(search) ||
    h.nombre.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin" style={{ color: "#0B6B60" }} /></div>

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold" style={{ color: "#1e293b" }}>📜 Historial de Interacciones</h1>
        <p className="text-sm" style={{ color: "#64748b" }}>Resultados de todos los giros — Busca por código, DNI o nombre</p>
      </div>

      {/* Search */}
      <div className="mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="🔍 Buscar por código, DNI o nombre..."
          className="w-full max-w-sm px-4 py-2.5 rounded-lg border text-sm"
          style={{ borderColor: "#e2e8f0", backgroundColor: "#fff" }}
        />
      </div>

      <div className="rounded-xl shadow-sm overflow-hidden" style={{ backgroundColor: "#fff", border: "1px solid #e2e8f0" }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ backgroundColor: "#f8fafc" }}>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: "#64748b" }}>Fecha/Hora</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: "#64748b" }}>DNI</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: "#64748b" }}>Nombre</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: "#64748b" }}>Premio</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: "#64748b" }}>Código</th>
                <th className="text-center px-4 py-3 font-semibold" style={{ color: "#64748b" }}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center" style={{ color: "#94a3b8" }}>Sin resultados</td></tr>
              ) : filtered.map((h) => {
                const estilo = ESTADO_STYLES[h.estadoCupon] || ESTADO_STYLES.GENERADO
                return (
                  <tr key={h.id} className="border-t" style={{ borderColor: "#f1f5f9" }}>
                    <td className="px-4 py-3" style={{ color: "#64748b" }}>
                      {new Date(h.fecha).toLocaleString("es-PE", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </td>
                    <td className="px-4 py-3 font-mono" style={{ color: "#1e293b" }}>{h.dni}</td>
                    <td className="px-4 py-3" style={{ color: "#1e293b" }}>{h.nombre}</td>
                    <td className="px-4 py-3" style={{ color: "#1e293b" }}>{h.premioNombre}</td>
                    <td className="px-4 py-3 font-mono font-bold" style={{ color: "#0B6B60" }}>{h.codigoCupon}</td>
                    <td className="px-4 py-3 text-center">
                      <select
                        value={h.estadoCupon}
                        onChange={(e) => updateEstado(h.id, e.target.value)}
                        className="px-2 py-1 rounded-lg text-xs font-semibold cursor-pointer border-0 outline-none"
                        style={{ backgroundColor: estilo.bg, color: estilo.color }}
                      >
                        <option value="GENERADO">🟡 Generado</option>
                        <option value="RECLAMADO_WA">🟢 Reclamado WA</option>
                        <option value="CANJEADO">🔴 Canjeado</option>
                      </select>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
