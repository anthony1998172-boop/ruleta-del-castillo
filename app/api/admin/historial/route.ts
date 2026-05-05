import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const historial = await prisma.interaccion.findMany({
      where: { descartado: false },
      include: {
        participante: { select: { nombre: true } },
        premio: { select: { nombre: true } },
      },
      orderBy: { fecha: "desc" },
    })

    const formatted = historial.map((h) => ({
      id: h.id,
      fecha: h.fecha,
      dni: h.dni,
      nombre: h.participante.nombre,
      premioNombre: h.premio.nombre,
      codigoCupon: h.codigoCupon,
      estadoCupon: h.estadoCupon,
    }))

    return NextResponse.json(formatted)
  } catch (error) {
    console.error("Error fetching historial:", error)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, estadoCupon } = body

    if (!id || !estadoCupon) {
      return NextResponse.json({ error: "ID y estadoCupon son requeridos" }, { status: 400 })
    }

    const validStates = ["GENERADO", "RECLAMADO_WA", "CANJEADO"]
    if (!validStates.includes(estadoCupon)) {
      return NextResponse.json({ error: "Estado inválido" }, { status: 400 })
    }

    const interaccion = await prisma.interaccion.update({
      where: { id },
      data: { estadoCupon },
    })

    return NextResponse.json(interaccion)
  } catch (error) {
    console.error("Error updating historial:", error)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}
