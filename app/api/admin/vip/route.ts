import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const vips = await prisma.vipClient.findMany({
      orderBy: { createdAt: "desc" },
    })
    return NextResponse.json(vips)
  } catch (error) {
    console.error("Error fetching VIPs:", error)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { dni, nombre, intentos } = body

    if (!dni || dni.length !== 8) {
      return NextResponse.json({ error: "DNI debe tener 8 dígitos" }, { status: 400 })
    }

    // Check if already exists
    const existing = await prisma.vipClient.findUnique({ where: { dni } })
    if (existing) {
      return NextResponse.json({ error: "Este DNI ya es VIP" }, { status: 409 })
    }

    const vip = await prisma.vipClient.create({
      data: {
        dni,
        nombre: nombre || null,
        intentos: intentos || 3,
      },
    })

    return NextResponse.json(vip)
  } catch (error) {
    console.error("Error creating VIP:", error)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ error: "ID es requerido" }, { status: 400 })
    }

    await prisma.vipClient.delete({
      where: { id: parseInt(id) },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting VIP:", error)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}
