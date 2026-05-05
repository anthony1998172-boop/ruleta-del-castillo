import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const dni = searchParams.get("dni")

  if (!dni || dni.length !== 8) {
    return NextResponse.json({ error: "DNI debe tener 8 dígitos" }, { status: 400 })
  }

  try {
    // 1. Check if already a participante
    const participante = await prisma.participante.findUnique({
      where: { dni },
      include: {
        interacciones: {
          where: { descartado: false }
        }
      }
    })

    if (participante) {
      // If they have a non-discarded interaction, their game is effectively over
      const yaGano = participante.interacciones.length > 0;
      
      return NextResponse.json({
        exists: true,
        isVip: participante.tipo === "VIP",
        nombre: participante.nombre,
        intentos: yaGano ? 0 : participante.intentos,
        requiresRegistration: false,
      })
    }

    // 2. Check if in VIP list
    const vip = await prisma.vipClient.findUnique({
      where: { dni },
    })

    if (vip) {
      return NextResponse.json({
        exists: false,
        isVip: true,
        nombre: vip.nombre || "",
        intentos: vip.intentos,
        requiresRegistration: false, // VIPs go straight in
        vipData: { nombre: vip.nombre, intentos: vip.intentos },
      })
    }

    // 3. New user - requires registration
    return NextResponse.json({
      exists: false,
      isVip: false,
      nombre: "",
      intentos: 1,
      requiresRegistration: true,
    })
  } catch (error) {
    console.error("Error verifying DNI:", error)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}
