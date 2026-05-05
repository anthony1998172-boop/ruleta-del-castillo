"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Gift, Crown, Users, ClipboardList } from "lucide-react"

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/premios", label: "Premios", icon: Gift },
  { href: "/admin/vip", label: "Clientes VIP", icon: Crown },
  { href: "/admin/participantes", label: "Participantes", icon: Users },
  { href: "/admin/historial", label: "Historial", icon: ClipboardList },
]

export default function AdminSidebar() {
  const pathname = usePathname()

  return (
    <aside
      className="w-64 min-h-dvh p-4 flex flex-col border-r"
      style={{ backgroundColor: "#ffffff", borderColor: "#e2e8f0" }}
    >
      {/* Header */}
      <div className="mb-6 px-3">
        <h2 className="text-sm font-bold uppercase tracking-wider" style={{ color: "#0B6B60" }}>
          🎰 Ruleta Admin
        </h2>
        <p className="text-xs mt-0.5" style={{ color: "#94a3b8" }}>
          Mes de Mamá 2026
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all"
              style={{
                backgroundColor: isActive ? "rgba(11,107,96,0.08)" : "transparent",
                color: isActive ? "#0B6B60" : "#64748b",
              }}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="mt-auto pt-4 px-3">
        <Link
          href="/"
          className="text-xs underline"
          style={{ color: "#94a3b8" }}
        >
          ← Ver Ruleta
        </Link>
      </div>
    </aside>
  )
}
