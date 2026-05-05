import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { interaccionId, action } = body

    if (!interaccionId || !action) {
      return NextResponse.json({ error: "interaccionId y action son requeridos" }, { status: 400 })
    }

    const interaccion = await prisma.interaccion.findUnique({
      where: { id: interaccionId },
      include: { premio: true, participante: true },
    })

    if (!interaccion) {
      return NextResponse.json({ error: "Interacción no encontrada" }, { status: 404 })
    }

    if (action === "KEEP") {
      // Mark coupon as claimed, ready for WhatsApp
      await prisma.interaccion.update({
        where: { id: interaccionId },
        data: { estadoCupon: "GENERADO" }, // stays as GENERADO until claimed via WA
      })

      const dni = interaccion.dni
      const codigo = interaccion.codigoCupon
      const waMessage = `¡Hola Irene! Acabo de ganar en la ruleta del mes de Mamá. Mi DNI es ${dni} y mi código es ${codigo}. Quiero reclamarlo.`
      const waUrl = `https://wa.me/51996120231?text=${encodeURIComponent(waMessage)}`

      return NextResponse.json({
        success: true,
        codigoCupon: interaccion.codigoCupon,
        premioNombre: interaccion.premio.nombre,
        whatsappUrl: waUrl,
      })
    }

    if (action === "RETRY") {
      // Discard the prize: mark as discarded, return stock
      await prisma.$transaction([
        prisma.interaccion.update({
          where: { id: interaccionId },
          data: { descartado: true },
        }),
        prisma.premio.update({
          where: { id: interaccion.premioId },
          data: { stockDisponible: { increment: 1 } },
        }),
      ])

      return NextResponse.json({
        success: true,
        discarded: true,
        intentosRestantes: interaccion.participante.intentos,
      })
    }

    return NextResponse.json({ error: "Acción inválida" }, { status: 400 })
  } catch (error) {
    console.error("Error claiming:", error)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}
