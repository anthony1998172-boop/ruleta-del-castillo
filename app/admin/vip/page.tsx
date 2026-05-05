"use client"

import { useEffect, useState } from "react"
import { Loader2, Trash2, Plus } from "lucide-react"
import { toast } from "sonner"

interface VipClient {
  id: number
  dni: string
  nombre: string | null
  intentos: number
  createdAt: string
}

export default function AdminVipPage() {
  const [vips, setVips] = useState<VipClient[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [newDni, setNewDni] = useState("")
  const [newNombre, setNewNombre] = useState("")
  const [newIntentos, setNewIntentos] = useState(3)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    try {
      const res = await fetch("/api/admin/vip")
      const data = await res.json()
      setVips(data)
    } catch {
      toast.error("Error cargando VIPs")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const addVip = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newDni.length !== 8) return
    setSaving(true)
    try {
      const res = await fetch("/api/admin/vip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dni: newDni, nombre: newNombre || null, intentos: newIntentos }),
      })
      const data = await res.json()
      if (res.ok) {
        toast.success("Cliente VIP agregado")
        setNewDni("")
        setNewNombre("")
        setNewIntentos(3)
        setShowForm(false)
        load()
      } else {
        toast.error(data.error || "Error al agregar")
      }
    } catch {
      toast.error("Error de conexión")
    } finally {
      setSaving(false)
    }
  }

  const deleteVip = async (id: number) => {
    if (!confirm("¿Eliminar este cliente VIP?")) return
    try {
      const res = await fetch(`/api/admin/vip?id=${id}`, { method: "DELETE" })
      if (res.ok) {
        toast.success("Cliente VIP eliminado")
        load()
      } else {
        toast.error("Error al eliminar")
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
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "#1e293b" }}>
            👑 Clientes VIP
          </h1>
          <p className="text-sm" style={{ color: "#64748b" }}>
            La Familia Del Castillo — Reciben {newIntentos} intentos automáticos
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-all"
          style={{
            background: "linear-gradient(135deg, #0B6B60 0%, #08524A 100%)",
            color: "#ffffff",
          }}
        >
          <Plus className="h-4 w-4" />
          Agregar VIP
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="rounded-xl p-5 mb-6 shadow-sm" style={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0" }}>
          <form onSubmit={addVip} className="flex flex-wrap items-end gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: "#64748b" }}>DNI</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={8}
                value={newDni}
                onChange={(e) => setNewDni(e.target.value.replace(/\D/g, ""))}
                placeholder="12345678"
                className="px-3 py-2 rounded-lg border text-sm w-32"
                style={{ borderColor: "#e2e8f0" }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: "#64748b" }}>Nombre (opcional)</label>
              <input
                type="text"
                value={newNombre}
                onChange={(e) => setNewNombre(e.target.value)}
                placeholder="María García"
                className="px-3 py-2 rounded-lg border text-sm w-48"
                style={{ borderColor: "#e2e8f0" }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: "#64748b" }}>Intentos</label>
              <input
                type="number"
                value={newIntentos}
                onChange={(e) => setNewIntentos(parseInt(e.target.value))}
                className="px-3 py-2 rounded-lg border text-sm w-20"
                style={{ borderColor: "#e2e8f0" }}
                min={1}
              />
            </div>
            <button
              type="submit"
              disabled={newDni.length !== 8 || saving}
              className="px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-50 flex items-center"
              style={{ background: "linear-gradient(135deg, #0B6B60 0%, #08524A 100%)", color: "#ffffff" }}
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
              Guardar
            </button>
          </form>
        </div>
      )}

      {/* Table */}
      <div className="rounded-xl shadow-sm overflow-hidden" style={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0" }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ backgroundColor: "#f8fafc" }}>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: "#64748b" }}>DNI</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: "#64748b" }}>Nombre</th>
                <th className="text-center px-4 py-3 font-semibold" style={{ color: "#64748b" }}>Intentos</th>
                <th className="text-left px-4 py-3 font-semibold" style={{ color: "#64748b" }}>Fecha de Ingreso</th>
                <th className="text-center px-4 py-3 font-semibold" style={{ color: "#64748b" }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {vips.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center" style={{ color: "#94a3b8" }}>
                    No hay clientes VIP registrados
                  </td>
                </tr>
              ) : (
                vips.map((vip) => (
                  <tr key={vip.id} className="border-t" style={{ borderColor: "#f1f5f9" }}>
                    <td className="px-4 py-3 font-mono font-medium" style={{ color: "#1e293b" }}>{vip.dni}</td>
                    <td className="px-4 py-3" style={{ color: "#1e293b" }}>{vip.nombre || "—"}</td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className="px-2 py-0.5 rounded-full text-xs font-bold"
                        style={{ backgroundColor: "rgba(212,168,68,0.1)", color: "#92400e" }}
                      >
                        {vip.intentos}
                      </span>
                    </td>
                    <td className="px-4 py-3" style={{ color: "#64748b" }}>
                      {new Date(vip.createdAt).toLocaleDateString("es-PE")}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => deleteVip(vip.id)}
                        className="p-1.5 rounded-lg cursor-pointer transition-all"
                        style={{ backgroundColor: "rgba(232,93,93,0.08)" }}
                      >
                        <Trash2 className="h-3.5 w-3.5" style={{ color: "#E85D5D" }} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
