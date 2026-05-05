"use client"

import { ReactNode } from "react"
import LoginGate from "@/components/admin/login-gate"
import AdminSidebar from "@/components/admin/sidebar"

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <LoginGate>
      <div className="flex min-h-dvh" style={{ backgroundColor: "#f8fafc" }}>
        <AdminSidebar />
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </LoginGate>
  )
}
