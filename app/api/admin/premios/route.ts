import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const premios = await prisma.premio.findMany({
      orderBy: { id: "asc" },
    })
    return NextResponse.json(premios)
  } catch (error) {
    console.error("Error fetching premios:", error)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, nombre, stockTotal, stockDisponible, probabilidad, color, activo } = body

    if (!id) {
      return NextResponse.json({ error: "ID es requerido" }, { status: 400 })
    }

    const updateData: Record<string, unknown> = {}
    if (nombre !== undefined) updateData.nombre = nombre
    if (stockTotal !== undefined) updateData.stockTotal = stockTotal
    if (stockDisponible !== undefined) updateData.stockDisponible = stockDisponible
    if (probabilidad !== undefined) updateData.probabilidad = probabilidad
    if (color !== undefined) updateData.color = color
    if (activo !== undefined) updateData.activo = activo

    const premio = await prisma.premio.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json(premio)
  } catch (error) {
    console.error("Error updating premio:", error)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}
