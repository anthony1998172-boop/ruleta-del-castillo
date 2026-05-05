"use client"

import { useState, useCallback, useEffect } from "react"
import { motion } from "framer-motion"
import Image from "next/image"
import { useRouter } from "next/navigation"
import PrizeWheel, { PrizeSegment } from "@/components/prize-wheel"
import CelebrationModal from "@/components/celebration-modal"
import { Loader2 } from "lucide-react"

interface UserData {
  dni: string
  nombre: string
  intentos: number
  isVip: boolean
}

export default function RuletaPage() {
  const router = useRouter()
  const [userData, setUserData] = useState<UserData | null>(null)
  const [premios, setPremios] = useState<PrizeSegment[]>([])
  const [isSpinning, setIsSpinning] = useState(false)
  const [targetIndex, setTargetIndex] = useState<number | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [wonPrize, setWonPrize] = useState<{
    nombre: string
    codigoCupon: string
    interaccionId: number
  } | null>(null)
  const [currentIntentos, setCurrentIntentos] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [loadingPremios, setLoadingPremios] = useState(true)

  // Load user data from session
  useEffect(() => {
    const stored = sessionStorage.getItem("ruletaUser")
    if (!stored) {
      router.push("/")
      return
    }
    const data: UserData = JSON.parse(stored)
    setUserData(data)
    setCurrentIntentos(data.intentos)
  }, [router])

  // Load prizes from API
  useEffect(() => {
    const loadPremios = async () => {
      try {
        const res = await fetch("/api/admin/premios")
        const data = await res.json()
        const activePremios = data
          .filter((p: { activo: boolean }) => p.activo)
          .map((p: { id: number; nombre: string; color: string }) => {
            let nombreMostrar = p.nombre;
            if (p.nombre.includes("Crema Antimicótica Footmic (Sorpresa)")) nombreMostrar = "🎁 Sorpresa N° 1";
            else if (p.nombre.includes("Desodorante para Pies (Sorpresa)")) nombreMostrar = "🎁 Sorpresa N° 2";
            else if (p.nombre.includes("Premio Comodín Sorpresa")) nombreMostrar = "🎁 Sorpresa N° 3";
            else {
              if (p.nombre.toLowerCase().includes("profilaxis")) nombreMostrar = "🦶 " + p.nombre;
              else if (p.nombre.toLowerCase().includes("dscto") || p.nombre.toLowerCase().includes("descuento")) nombreMostrar = "🏷️ " + p.nombre;
              else if (p.nombre.toLowerCase().includes("láser")) nombreMostrar = "⚡ " + p.nombre;
              else if (p.nombre.toLowerCase().includes("reflexología")) nombreMostrar = "💆‍♀️ " + p.nombre;
              else if (p.nombre.toLowerCase().includes("amigo")) nombreMostrar = "👥 " + p.nombre;
              else if (p.nombre.toLowerCase().includes("evaluación") || p.nombre.toLowerCase().includes("eval.")) nombreMostrar = "🔎 " + p.nombre;
              else if (p.nombre.toLowerCase().includes("exfoliación") || p.nombre.toLowerCase().includes("hidratación")) nombreMostrar = "✨ " + p.nombre;
              else nombreMostrar = "🎁 " + p.nombre;
            }
            
            return {
              id: p.id,
              nombre: nombreMostrar,
              color: p.color,
            };
          })
        setPremios(activePremios)
      } catch {
        setError("Error cargando premios")
      } finally {
        setLoadingPremios(false)
      }
    }
    loadPremios()
  }, [])

  const handleSpin = async () => {
    if (isSpinning || currentIntentos <= 0 || !userData) return
    setError(null)

    try {
      setIsSpinning(true)
      const res = await fetch("/api/spin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dni: userData.dni }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Error al girar")
        setIsSpinning(false)
        return
      }

      setTargetIndex(data.premioIndex)
      setCurrentIntentos(data.intentosRestantes)
      setWonPrize({
        nombre: data.premioNombre,
        codigoCupon: data.codigoCupon,
        interaccionId: data.interaccionId,
      })
    } catch {
      setError("Error de conexión. Intenta de nuevo.")
      setIsSpinning(false)
    }
  }

  const handleSpinEnd = useCallback(() => {
    setIsSpinning(false)
    setTargetIndex(null)
    setTimeout(() => setShowModal(true), 300)
  }, [])

  const handleCloseModal = () => {
    setShowModal(false)
    setWonPrize(null)
    if (currentIntentos <= 0) {
      // Redirect back after a moment
      setTimeout(() => router.push("/"), 500)
    }
  }

  const handleRetry = () => {
    setShowModal(false)
    setWonPrize(null)
    // User can spin again
  }

  const noIntentos = currentIntentos <= 0 && !showModal

  if (!userData) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" style={{ color: "#0B6B60" }} />
      </div>
    )
  }

  return (
    <div className="min-h-dvh flex flex-col items-center p-4 relative overflow-hidden bg-white">

      {/* Floating petals */}
      {[...Array(4)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute text-xl pointer-events-none select-none"
          style={{ left: `${10 + i * 25}%`, top: `${5 + (i % 2) * 15}%` }}
          animate={{
            y: [0, -15, 0],
            rotate: [0, 10, -10, 0],
            opacity: [0.2, 0.5, 0.2],
          }}
          transition={{ duration: 5 + i, repeat: Infinity, ease: "easeInOut", delay: i * 0.8 }}
        >
          {"🌸"}
        </motion.div>
      ))}

      <div className="relative z-10 flex flex-col items-center w-full max-w-md">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 mb-2"
        >
          <Image
            src="/images/logo.png"
            alt="Podología Integral Esther Del Castillo"
            width={200}
            height={80}
            className="object-contain"
            priority
          />
        </motion.div>

        {/* Welcome text */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-center mb-4"
        >
          <p className="text-sm font-semibold uppercase tracking-widest" style={{ color: "#0B6B60" }}>
            Bienvenido/a {userData.isVip && "👑"}
          </p>
          <h2 className="text-2xl font-bold font-serif mt-1" style={{ color: "#1a1a2e" }}>
            {userData.nombre}
          </h2>
          <div className="flex items-center justify-center gap-2 mt-2">
            <div
              className="px-3 py-1 rounded-full text-xs font-semibold"
              style={{
                backgroundColor: currentIntentos > 0 ? "rgba(11,107,96,0.1)" : "rgba(232,93,93,0.1)",
                color: currentIntentos > 0 ? "#0B6B60" : "#E85D5D",
              }}
            >
              {currentIntentos > 0
                ? `${currentIntentos} intento${currentIntentos > 1 ? "s" : ""} restante${currentIntentos > 1 ? "s" : ""}`
                : "Sin intentos"}
            </div>
          </div>
        </motion.div>

        {/* Wheel */}
        {loadingPremios ? (
          <div className="py-20">
            <Loader2 className="h-10 w-10 animate-spin mx-auto" style={{ color: "#0B6B60" }} />
            <p className="text-sm mt-3" style={{ color: "#6b7280" }}>Cargando ruleta...</p>
          </div>
        ) : (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.4, type: "spring", damping: 15 }}
            className="relative"
          >
            <PrizeWheel
              premios={premios}
              onSpinEnd={handleSpinEnd}
              targetIndex={targetIndex}
              isSpinning={isSpinning}
            />
          </motion.div>
        )}

        {/* Spin button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-6 w-full max-w-xs"
        >
          {noIntentos ? (
            <div className="text-center">
              <div
                className="rounded-2xl p-5 mb-4"
                style={{
                  background: "linear-gradient(135deg, rgba(11,107,96,0.08) 0%, rgba(0,191,166,0.08) 100%)",
                  border: "1px solid rgba(11,107,96,0.15)",
                }}
              >
                <p className="text-lg mb-1">{"🌷"}</p>
                <p className="text-sm font-medium" style={{ color: "#1a1a2e" }}>
                  ¡Gracias por participar!
                </p>
                <p className="text-xs mt-1" style={{ color: "#6b7280" }}>
                  Revisa tu WhatsApp para coordinar tus premios 🌸
                </p>
              </div>
              <button
                onClick={() => router.push("/")}
                className="text-xs underline cursor-pointer"
                style={{ color: "#0B6B60" }}
              >
                Volver al inicio
              </button>
            </div>
          ) : (
            <>
              <motion.button
                onClick={handleSpin}
                disabled={isSpinning || currentIntentos <= 0 || loadingPremios}
                whileHover={{ scale: !isSpinning ? 1.03 : 1 }}
                whileTap={{ scale: !isSpinning ? 0.97 : 1 }}
                className="w-full py-4 rounded-2xl font-bold text-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center"
                style={{
                  background: isSpinning
                    ? "linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)"
                    : "linear-gradient(135deg, #0B6B60 0%, #08524A 100%)",
                  color: "#ffffff",
                  boxShadow: !isSpinning ? "0 6px 25px rgba(11,107,96,0.4)" : "none",
                }}
              >
                {isSpinning ? (
                  <motion.span
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="inline-block mr-2"
                  >
                    {"🎯"}
                  </motion.span>
                ) : (
                  <span className="mr-2">{"🎰"}</span>
                )}
                {isSpinning ? "Girando..." : "¡GIRAR LA RULETA!"}
              </motion.button>

              {error && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center text-xs mt-3"
                  style={{ color: "#E85D5D" }}
                >
                  {error}
                </motion.p>
              )}
            </>
          )}
        </motion.div>
      </div>

      {/* Celebration Modal */}
      {wonPrize && userData && (
        <CelebrationModal
          isOpen={showModal}
          premioNombre={wonPrize.nombre}
          codigoCupon={wonPrize.codigoCupon}
          interaccionId={wonPrize.interaccionId}
          nombreUsuario={userData.nombre}
          intentosRestantes={currentIntentos}
          dni={userData.dni}
          onClose={handleCloseModal}
          onRetry={handleRetry}
        />
      )}
    </div>
  )
}
