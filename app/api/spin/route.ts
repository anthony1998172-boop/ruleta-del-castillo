import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { selectPrizeByProbability } from "@/lib/prizes"
import { generateCouponCode } from "@/lib/coupon"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { dni } = body

    if (!dni || typeof dni !== "string") {
      return NextResponse.json({ error: "DNI es requerido" }, { status: 400 })
    }

    // Get participant
    const participante = await prisma.participante.findUnique({ 
      where: { dni },
      include: {
        interacciones: { where: { descartado: false } }
      }
    })
    if (!participante) {
      return NextResponse.json({ error: "Participante no encontrado. Regístrate primero." }, { status: 404 })
    }

    if (participante.interacciones.length > 0) {
      return NextResponse.json({ error: "Ya has ganado un premio, no puedes seguir girando" }, { status: 403 })
    }

    if (participante.intentos <= 0) {
      return NextResponse.json({ error: "Ya no tienes intentos disponibles" }, { status: 403 })
    }

    // Get all prizes for selection
    const premios = await prisma.premio.findMany()
    const premioId = selectPrizeByProbability(premios)

    if (premioId === null) {
      return NextResponse.json({ error: "No hay premios disponibles en este momento" }, { status: 503 })
    }

    const premio = premios.find((p) => p.id === premioId)!

    // Generate unique coupon code (with retry for uniqueness)
    let codigoCupon = ""
    let attempts = 0
    while (attempts < 10) {
      codigoCupon = generateCouponCode(premio.formatoCupon)
      const existing = await prisma.interaccion.findUnique({ where: { codigoCupon } })
      if (!existing) break
      attempts++
    }

    if (attempts >= 10) {
      return NextResponse.json({ error: "Error generando código de cupón" }, { status: 500 })
    }

    // Transaction: decrement stock, decrement intentos, create interaccion
    const [, updatedParticipante, interaccion] = await prisma.$transaction([
      prisma.premio.update({
        where: { id: premioId },
        data: { stockDisponible: { decrement: 1 } },
      }),
      prisma.participante.update({
        where: { dni },
        data: { intentos: { decrement: 1 } },
      }),
      prisma.interaccion.create({
        data: {
          dni,
          premioId,
          codigoCupon,
          estadoCupon: "GENERADO",
          descartado: false,
        },
      }),
    ])

    // Get the index of the prize in the full list (for wheel animation)
    const allPremios = await prisma.premio.findMany({ orderBy: { id: "asc" } })
    const premioIndex = allPremios.findIndex((p) => p.id === premioId)

    return NextResponse.json({
      premioId,
      premioIndex,
      premioNombre: premio.nombre,
      codigoCupon,
      interaccionId: interaccion.id,
      intentosRestantes: updatedParticipante.intentos,
    })
  } catch (error) {
    console.error("Error spinning:", error)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}
