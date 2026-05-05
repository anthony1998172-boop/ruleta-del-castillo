import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    // Total spins today (non-discarded)
    const girosHoy = await prisma.interaccion.count({
      where: {
        fecha: { gte: today, lt: tomorrow },
        descartado: false,
      },
    })

    // New leads today (non-VIP participants registered today)
    const nuevosLeads = await prisma.participante.count({
      where: {
        tipo: "NUEVO",
        createdAt: { gte: today, lt: tomorrow },
      },
    })

    // Most awarded prize
    const premioMasEntregado = await prisma.interaccion.groupBy({
      by: ["premioId"],
      where: { descartado: false },
      _count: { premioId: true },
      orderBy: { _count: { premioId: "desc" } },
      take: 1,
    })

    let premioTopNombre = "Sin datos"
    let premioTopCount = 0
    if (premioMasEntregado.length > 0) {
      const premio = await prisma.premio.findUnique({
        where: { id: premioMasEntregado[0].premioId },
      })
      premioTopNombre = premio?.nombre || "Desconocido"
      premioTopCount = premioMasEntregado[0]._count.premioId
    }

    // Stock alerts (prizes with stock <= 2)
    const alertasStock = await prisma.premio.findMany({
      where: {
        activo: true,
        stockDisponible: { lte: 2 },
      },
      select: { id: true, nombre: true, stockDisponible: true },
    })

    // Total participants
    const totalParticipantes = await prisma.participante.count()

    // Total VIPs
    const totalVips = await prisma.participante.count({
      where: { tipo: "VIP" },
    })

    return NextResponse.json({
      girosHoy,
      nuevosLeads,
      premioTop: { nombre: premioTopNombre, count: premioTopCount },
      alertasStock,
      totalParticipantes,
      totalVips,
    })
  } catch (error) {
    console.error("Error dashboard:", error)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}
