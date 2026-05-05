import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { dni, nombre, celular } = body

    if (!dni || dni.length !== 8) {
      return NextResponse.json({ error: "DNI debe tener 8 dígitos" }, { status: 400 })
    }

    // Check if already registered
    const existing = await prisma.participante.findUnique({ where: { dni } })
    if (existing) {
      return NextResponse.json({
        nombre: existing.nombre,
        intentos: existing.intentos,
        tipo: existing.tipo,
      })
    }

    // Check if VIP
    const vip = await prisma.vipClient.findUnique({ where: { dni } })

    if (vip) {
      // Register VIP participant
      const participante = await prisma.participante.create({
        data: {
          dni,
          nombre: vip.nombre || nombre || "Cliente VIP",
          celular: celular || null,
          tipo: "VIP",
          intentos: vip.intentos,
        },
      })

      return NextResponse.json({
        nombre: participante.nombre,
        intentos: participante.intentos,
        tipo: participante.tipo,
      })
    }

    // Register new participant
    if (!nombre) {
      return NextResponse.json({ error: "El nombre es requerido" }, { status: 400 })
    }

    const participante = await prisma.participante.create({
      data: {
        dni,
        nombre,
        celular: celular || null,
        tipo: "NUEVO",
        intentos: 1,
      },
    })

    return NextResponse.json({
      nombre: participante.nombre,
      intentos: participante.intentos,
      tipo: participante.tipo,
    })
  } catch (error) {
    console.error("Error registering:", error)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}
