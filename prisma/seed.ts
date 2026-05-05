import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
  // Create schema if not exists
  await prisma.$executeRawUnsafe(`CREATE SCHEMA IF NOT EXISTS ruleta`)

  // Seed prizes
  const premios = [
    { nombre: "Profilaxis Integral GRATIS para Mamá", stockTotal: 5, stockDisponible: 5, probabilidad: 0.03, color: "#0B6B60", formatoCupon: "MAMA-PROFI-[XXXX]" },
    { nombre: "Reflexología Podal GRATIS (20min)", stockTotal: 5, stockDisponible: 5, probabilidad: 0.03, color: "#00BFA6", formatoCupon: "MAMA-RELAX-[XXXX]" },
    { nombre: "Exfoliación e Hidratación GRATIS", stockTotal: 5, stockDisponible: 5, probabilidad: 0.03, color: "#2DD4BF", formatoCupon: "MAMA-EXFOL-[XXXX]" },
    { nombre: "Crema Antimicótica Footmic (Sorpresa)", stockTotal: 12, stockDisponible: 12, probabilidad: 0.10, color: "#F59E0B", formatoCupon: "MAMA-CREMA-[XXXX]" },
    { nombre: "Tratamiento Láser 1 Sesión", stockTotal: 5, stockDisponible: 5, probabilidad: 0.03, color: "#6366F1", formatoCupon: "MAMA-LASER-[XXXX]" },
    { nombre: "Vale S/ 15.00 de Descuento", stockTotal: 5, stockDisponible: 5, probabilidad: 0.04, color: "#EC4899", formatoCupon: "MAMA-VAL15-[XXXX]" },
    { nombre: "20% Dscto para Acompañante", stockTotal: 20, stockDisponible: 20, probabilidad: 0.15, color: "#8B5CF6", formatoCupon: "MAMA-ACOMP-[XXXX]" },
    { nombre: "Eval. Gratuita + 10% Dscto Laca", stockTotal: 15, stockDisponible: 15, probabilidad: 0.12, color: "#14B8A6", formatoCupon: "MAMA-LACA-[XXXX]" },
    { nombre: "Profilaxis + Facial 20% Dscto", stockTotal: 10, stockDisponible: 10, probabilidad: 0.07, color: "#F472B6", formatoCupon: "MAMA-FACIAL-[XXXX]" },
    { nombre: "Tratamiento Ácido Nítrico 1 Sesión", stockTotal: 20, stockDisponible: 20, probabilidad: 0.15, color: "#0EA5E9", formatoCupon: "MAMA-ACIDO-[XXXX]" },
    { nombre: "Desodorante para Pies (Sorpresa)", stockTotal: 12, stockDisponible: 12, probabilidad: 0.10, color: "#A3E635", formatoCupon: "MAMA-DESOD-[XXXX]" },
    { nombre: "Trae Amigo: 50% en Sesión", stockTotal: 5, stockDisponible: 5, probabilidad: 0.05, color: "#FB923C", formatoCupon: "MAMA-AMIGO-[XXXX]" },
    { nombre: "Premio Comodín Sorpresa", stockTotal: 10, stockDisponible: 10, probabilidad: 0.10, color: "#D4A844", formatoCupon: "MAMA-EXTRA-[XXXX]" },
  ]

  for (const premio of premios) {
    await prisma.premio.upsert({
      where: { id: premios.indexOf(premio) + 1 },
      update: premio,
      create: premio,
    })
  }

  console.log("✅ Seed completed: 13 premios loaded")
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
