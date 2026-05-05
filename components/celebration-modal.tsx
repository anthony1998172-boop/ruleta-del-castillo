"use client"

import { useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import confetti from "canvas-confetti"
import { Loader2 } from "lucide-react"

interface CelebrationModalProps {
  isOpen: boolean
  premioNombre: string
  codigoCupon: string
  interaccionId: number
  nombreUsuario: string
  intentosRestantes: number
  dni: string
  onClose: () => void
  onRetry: () => void
}

type ModalState = "result" | "claimed" | "loading"

export default function CelebrationModal({
  isOpen,
  premioNombre,
  codigoCupon,
  interaccionId,
  nombreUsuario,
  intentosRestantes,
  dni,
  onClose,
  onRetry,
}: CelebrationModalProps) {
  const hasShot = useRef(false)
  const [modalState, setModalState] = useState<ModalState>("result")
  const [whatsappUrl, setWhatsappUrl] = useState("")
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen && !hasShot.current) {
      hasShot.current = true
      setModalState("result")
      setError(null)

      // Multi-burst confetti
      const fire = (particleRatio: number, opts: confetti.Options) => {
        confetti({
          origin: { y: 0.7 },
          ...opts,
          particleCount: Math.floor(200 * particleRatio),
        })
      }

      fire(0.25, { spread: 26, startVelocity: 55, colors: ["#0B6B60", "#00BFA6", "#f5d98e"] })
      fire(0.2, { spread: 60, colors: ["#00BFA6", "#34D399", "#ffffff"] })
      fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8, colors: ["#0B6B60", "#f5d98e", "#00BFA6"] })
      fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2, colors: ["#00BFA6", "#E0F5F1"] })
      fire(0.1, { spread: 120, startVelocity: 45, colors: ["#d4a844", "#f5d98e"] })

      setTimeout(() => {
        confetti({ particleCount: 80, spread: 100, origin: { x: 0.2, y: 0.6 }, colors: ["#0B6B60", "#00BFA6", "#f5d98e"] })
        confetti({ particleCount: 80, spread: 100, origin: { x: 0.8, y: 0.6 }, colors: ["#00BFA6", "#34D399", "#d4a844"] })
      }, 400)

      setTimeout(() => {
        confetti({ particleCount: 30, spread: 70, origin: { y: 0.5 }, shapes: ["star"], colors: ["#f5d98e", "#d4a844"], scalar: 1.5 })
      }, 800)
    }

    if (!isOpen) {
      hasShot.current = false
    }
  }, [isOpen])

  const handleKeep = async () => {
    setModalState("loading")
    setError(null)
    try {
      const res = await fetch("/api/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interaccionId, action: "KEEP" }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Error al reclamar")
        setModalState("result")
        return
      }
      setWhatsappUrl(data.whatsappUrl)
      setModalState("claimed")
    } catch {
      setError("Error de conexión")
      setModalState("result")
    }
  }

  const handleRetry = async () => {
    setModalState("loading")
    setError(null)
    try {
      const res = await fetch("/api/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interaccionId, action: "RETRY" }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Error al descartar")
        setModalState("result")
        return
      }
      onRetry()
    } catch {
      setError("Error de conexión")
      setModalState("result")
    }
  }

  // If last attempt, auto-claim
  const isLastAttempt = intentosRestantes <= 0

  useEffect(() => {
    if (isOpen && isLastAttempt && modalState === "result") {
      // Auto-trigger keep for last attempt after a brief delay
      const timer = setTimeout(() => {
        handleKeep()
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [isOpen, isLastAttempt, modalState])

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(0,0,0,0.65)", backdropFilter: "blur(6px)" }}
        >
          <motion.div
            initial={{ scale: 0.3, opacity: 0, rotateY: 90 }}
            animate={{ scale: 1, opacity: 1, rotateY: 0 }}
            exit={{ scale: 0.3, opacity: 0, rotateY: -90 }}
            transition={{ type: "spring", damping: 15, stiffness: 200 }}
            className="relative max-w-sm w-full rounded-3xl overflow-hidden shadow-2xl"
            style={{
              background: "linear-gradient(145deg, #0B6B60 0%, #08524A 50%, #064039 100%)",
            }}
          >
            {/* Decorative glow */}
            <div
              className="absolute top-0 left-0 right-0 h-32 opacity-20"
              style={{
                background: "radial-gradient(ellipse at 50% -20%, rgba(245,217,142,0.6) 0%, transparent 70%)",
              }}
            />

            <div className="relative p-8 text-center">
              {/* Stars */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute top-4 right-4 text-3xl opacity-60"
              >
                {"✨"}
              </motion.div>
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                className="absolute top-8 left-6 text-2xl opacity-40"
              >
                {"🌟"}
              </motion.div>

              {/* === RESULT STATE === */}
              {modalState === "result" && (
                <>
                  <motion.div
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    <p className="text-5xl mb-2">{"🎉"}</p>
                    <h2 className="text-2xl font-bold font-serif" style={{ color: "#F5D98E" }}>
                      ¡Felicidades!
                    </h2>
                    <p className="text-sm mt-1" style={{ color: "rgba(255,255,255,0.8)" }}>
                      {nombreUsuario} 🌸
                    </p>
                  </motion.div>

                  {/* Prize card */}
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.5, type: "spring", damping: 12 }}
                    className="mt-5 rounded-2xl p-5 mx-auto"
                    style={{
                      background: "linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.05) 100%)",
                      border: "1px solid rgba(245,217,142,0.3)",
                      backdropFilter: "blur(10px)",
                    }}
                  >
                    <p className="text-xs uppercase tracking-widest mb-2" style={{ color: "rgba(255,255,255,0.6)" }}>
                      Acabas de ganar
                    </p>
                    <h3 className="text-lg font-bold" style={{ color: "#ffffff" }}>
                      {premioNombre}
                    </h3>
                  </motion.div>

                  {error && (
                    <p className="text-xs mt-2" style={{ color: "#fca5a5" }}>{error}</p>
                  )}

                  {/* Buttons */}
                  {!isLastAttempt && intentosRestantes > 0 ? (
                    <motion.div
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.8 }}
                      className="mt-5 space-y-3"
                    >
                      {/* Keep button */}
                      <button
                        onClick={handleKeep}
                        className="w-full py-3.5 rounded-xl font-bold text-sm cursor-pointer transition-all"
                        style={{
                          background: "linear-gradient(135deg, #34D399 0%, #059669 100%)",
                          color: "#ffffff",
                          boxShadow: "0 4px 15px rgba(52,211,153,0.4)",
                        }}
                      >
                        🎁 ¡Me lo quedo! (Reclamar premio)
                      </button>

                      {/* Retry button */}
                      <button
                        onClick={handleRetry}
                        className="w-full py-3 rounded-xl font-semibold text-sm cursor-pointer transition-all"
                        style={{
                          background: "rgba(255,255,255,0.1)",
                          color: "rgba(255,255,255,0.7)",
                          border: "1px solid rgba(255,255,255,0.2)",
                        }}
                      >
                        🎲 Volver a intentar ({intentosRestantes} intento{intentosRestantes > 1 ? "s" : ""})
                      </button>

                      <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.4)" }}>
                        ⚠️ Si vuelves a girar, pierdes este premio
                      </p>
                    </motion.div>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 1 }}
                      className="mt-4"
                    >
                      <p className="text-xs" style={{ color: "rgba(255,255,255,0.5)" }}>
                        Preparando tu Ticket Dorado...
                      </p>
                      <Loader2 className="mx-auto mt-2 h-5 w-5 animate-spin text-white/50" />
                    </motion.div>
                  )}
                </>
              )}

              {/* === LOADING STATE === */}
              {modalState === "loading" && (
                <div className="py-8">
                  <Loader2 className="mx-auto h-10 w-10 animate-spin" style={{ color: "#F5D98E" }} />
                  <p className="text-sm mt-4" style={{ color: "rgba(255,255,255,0.7)" }}>
                    Procesando...
                  </p>
                </div>
              )}

              {/* === CLAIMED STATE (Ticket Dorado) === */}
              {modalState === "claimed" && (
                <>
                  <motion.div
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    <p className="text-5xl mb-2">{"🎉"}</p>
                    <h2 className="text-xl font-bold font-serif" style={{ color: "#F5D98E" }}>
                      ¡Excelente elección!
                    </h2>
                    <p className="text-sm mt-1" style={{ color: "rgba(255,255,255,0.8)" }}>
                      Tu premio ya está separado a tu nombre. 🌸
                    </p>
                  </motion.div>

                  {/* Ticket Dorado */}
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.5, type: "spring", damping: 12 }}
                    className="mt-5 rounded-2xl p-5 mx-auto"
                    style={{
                      background: "linear-gradient(135deg, rgba(245,217,142,0.25) 0%, rgba(212,168,68,0.15) 100%)",
                      border: "2px solid rgba(245,217,142,0.5)",
                    }}
                  >
                    <p className="text-xs uppercase tracking-widest mb-1" style={{ color: "rgba(255,255,255,0.6)" }}>
                      Premio
                    </p>
                    <p className="text-base font-bold" style={{ color: "#ffffff" }}>
                      {premioNombre}
                    </p>
                    <div className="mt-3 pt-3" style={{ borderTop: "1px dashed rgba(245,217,142,0.3)" }}>
                      <p className="text-xs uppercase tracking-widest mb-1" style={{ color: "rgba(245,217,142,0.8)" }}>
                        🎫 Tu Ticket Dorado es:
                      </p>
                      <p className="text-2xl font-bold tracking-wider" style={{ color: "#F5D98E" }}>
                        {codigoCupon}
                      </p>
                    </div>
                  </motion.div>

                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    className="text-xs mt-3"
                    style={{ color: "rgba(255,255,255,0.6)" }}
                  >
                    Haz clic en el botón de abajo para validarlo en nuestro WhatsApp y agendar tu cita.
                  </motion.p>

                  {/* WhatsApp Button */}
                  <motion.a
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 1 }}
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 w-full py-4 rounded-2xl font-bold text-base cursor-pointer transition-all flex items-center justify-center"
                    style={{
                      background: "linear-gradient(135deg, #25D366 0%, #128C7E 100%)",
                      color: "#ffffff",
                      boxShadow: "0 6px 25px rgba(37,211,102,0.4)",
                      display: "flex",
                    }}
                  >
                    <span className="mr-2 text-xl">{"📲"}</span>
                    Reclamar mi premio por WhatsApp
                  </motion.a>

                  {/* Close button */}
                  <button
                    onClick={onClose}
                    className="mt-4 text-xs underline cursor-pointer"
                    style={{ color: "rgba(255,255,255,0.4)" }}
                  >
                    Cerrar
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
