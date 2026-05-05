"use client"

import { useEffect, useState } from "react"
import { Loader2, Pencil, X, Check } from "lucide-react"
import { toast } from "sonner"

interface Premio {
  id: number
  nombre: string
  stockTotal: number
  stockDisponible: number
  probabilidad: number
  color: string
  formatoCupon: string
  activo: boolean
}

export default function AdminPremiosPage() {
  const [premios, setPremios] = useState<Premio[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editData, setEditData] = useState<Partial<Premio>>({})

  const load = async () => {
    try {
      const res = await fetch("/api/admin/premios")
      const data = await res.json()
      setPremios(data)
    } catch {
      toast.error("Error cargando premios")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const startEdit = (premio: Premio) => {
    setEditingId(premio.id)
    setEditData({
      nombre: premio.nombre,
      stockTotal: premio.stockTotal,
      stockDisponible: premio.stockDisponible,
      probabilidad: premio.probabilidad,
    })
  }

  const saveEdit = async (id: number) => {
    try {
      const res = await fetch("/api/admin/premios", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...editData }),
      })
      if (res.ok) {
        toast.success("Premio actualizado")
        setEditingId(null)
        load()
      } else {
        toast.error("Error al actualizar")
      }
    } catch {
      toast.error("Error de conexión")
    }
  }

  const toggleActivo = async (premio: Premio) => {
    try {
      const res = await fetch("/api/admin/premios", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: premio.id, activo: !premio.activo }),
      })
      if (res.ok) {
        toast.success(premio.activo ? "Premio desactivado" : "Premio activado")
        load()
      }
    } catch {
      toast.error("Error de conexión")
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin" style={{ color: "#0B6B60" }} />
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold" style={{ color: "#1e293b" }}>
          🎁 Gestión de Premios
        </h1>
        <p className="text-sm" style={{ color: "#64748b" }}>
          Edita las opciones de la ruleta en tiempo real
        </p>
      </div>

      <div className="rounded-xl shadow-sm overflow-hidden" style={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0" }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ backgroundColor: "#f8fafc" }}>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: "#64748b" }}>Premio</th>
                <th className="text-center px-4 py-3 font-semibold" style={{ color: "#64748b" }}>Stock Total</th>
                <th className="text-center px-4 py-3 font-semibold" style={{ color: "#64748b" }}>Disponible</th>
                <th className="text-center px-4 py-3 font-semibold" style={{ color: "#64748b" }}>Prob. (%)</th>
                <th className="text-center px-4 py-3 font-semibold" style={{ color: "#64748b" }}>Color</th>
                <th className="text-center px-4 py-3 font-semibold" style={{ color: "#64748b" }}>Estado</th>
                <th className="text-center px-4 py-3 font-semibold" style={{ color: "#64748b" }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {premios.map((premio) => (
                <tr key={premio.id} className="border-t" style={{ borderColor: "#f1f5f9" }}>
                  <td className="px-4 py-3">
                    {editingId === premio.id ? (
                      <input
                        type="text"
                        value={editData.nombre || ""}
                        onChange={(e) => setEditData({ ...editData, nombre: e.target.value })}
                        className="w-full px-2 py-1 rounded border text-sm"
                        style={{ borderColor: "#e2e8f0" }}
                      />
                    ) : (
                      <span className="font-medium" style={{ color: "#1e293b" }}>{premio.nombre}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {editingId === premio.id ? (
                      <input
                        type="number"
                        value={editData.stockTotal || 0}
                        onChange={(e) => setEditData({ ...editData, stockTotal: parseInt(e.target.value) })}
                        className="w-16 px-2 py-1 rounded border text-sm text-center"
                        style={{ borderColor: "#e2e8f0" }}
                      />
                    ) : (
                      premio.stockTotal
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {editingId === premio.id ? (
                      <input
                        type="number"
                        value={editData.stockDisponible || 0}
                        onChange={(e) => setEditData({ ...editData, stockDisponible: parseInt(e.target.value) })}
                        className="w-16 px-2 py-1 rounded border text-sm text-center"
                        style={{ borderColor: "#e2e8f0" }}
                      />
                    ) : (
                      <span
                        className="font-semibold"
                        style={{
                          color: premio.stockDisponible <= 2 ? "#E85D5D" : premio.stockDisponible <= 5 ? "#F59E0B" : "#34D399",
                        }}
                      >
                        {premio.stockDisponible}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {editingId === premio.id ? (
                      <input
                        type="number"
                        step="0.1"
                        value={editData.probabilidad || 0}
                        onChange={(e) => setEditData({ ...editData, probabilidad: parseFloat(e.target.value) })}
                        className="w-16 px-2 py-1 rounded border text-sm text-center"
                        style={{ borderColor: "#e2e8f0" }}
                      />
                    ) : (
                      `${(premio.probabilidad * 100).toFixed(1)}%`
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div
                      className="w-6 h-6 rounded mx-auto border"
                      style={{ backgroundColor: premio.color, borderColor: "#e2e8f0" }}
                    />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => toggleActivo(premio)}
                      className="px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-all"
                      style={{
                        backgroundColor: premio.activo ? "rgba(52,211,153,0.1)" : "rgba(232,93,93,0.1)",
                        color: premio.activo ? "#059669" : "#E85D5D",
                      }}
                    >
                      {premio.activo ? "Activo" : "Inactivo"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {editingId === premio.id ? (
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => saveEdit(premio.id)}
                          className="p-1.5 rounded-lg cursor-pointer transition-all"
                          style={{ backgroundColor: "rgba(52,211,153,0.1)" }}
                        >
                          <Check className="h-3.5 w-3.5" style={{ color: "#059669" }} />
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="p-1.5 rounded-lg cursor-pointer transition-all"
                          style={{ backgroundColor: "rgba(232,93,93,0.1)" }}
                        >
                          <X className="h-3.5 w-3.5" style={{ color: "#E85D5D" }} />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => startEdit(premio)}
                        className="p-1.5 rounded-lg cursor-pointer transition-all"
                        style={{ backgroundColor: "rgba(11,107,96,0.08)" }}
                      >
                        <Pencil className="h-3.5 w-3.5" style={{ color: "#0B6B60" }} />
                      </button>
                    )}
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
