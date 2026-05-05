import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const participantes = await prisma.participante.findMany({
      orderBy: { createdAt: "desc" },
    })
    return NextResponse.json(participantes)
  } catch (error) {
    console.error("Error fetching participantes:", error)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { dni, action } = body

    if (action === "ADD_INTENTO") {
      if (!dni) {
        return NextResponse.json({ error: "DNI es requerido" }, { status: 400 })
      }

      const participante = await prisma.participante.update({
        where: { dni },
        data: { intentos: { increment: 1 } },
      })

      return NextResponse.json(participante)
    }

    return NextResponse.json({ error: "Acción inválida" }, { status: 400 })
  } catch (error) {
    console.error("Error updating participante:", error)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}
