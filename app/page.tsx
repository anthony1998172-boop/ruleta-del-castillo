"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

type Screen = "dni" | "vip-welcome" | "register"

interface VipData {
  nombre: string
  intentos: number
}

export default function HomePage() {
  const router = useRouter()
  const [screen, setScreen] = useState<Screen>("dni")
  const [dni, setDni] = useState("")
  const [nombre, setNombre] = useState("")
  const [celular, setCelular] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [vipData, setVipData] = useState<VipData | null>(null)

  const handleDniSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (dni.length !== 8) return
    setIsLoading(true)
    setError(null)

    try {
      const res = await fetch(`/api/verify-dni?dni=${dni}`)
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Error al verificar DNI")
        return
      }

      if (data.exists) {
        // Already registered participant
        if (data.intentos <= 0) {
          setError("Ya no tienes intentos disponibles. ¡Gracias por participar! 🌸")
          return
        }
        // Go directly to roulette
        sessionStorage.setItem("ruletaUser", JSON.stringify({
          dni,
          nombre: data.nombre,
          intentos: data.intentos,
          isVip: data.isVip,
        }))
        router.push("/ruleta")
        return
      }

      if (data.isVip) {
        // VIP not yet registered - show welcome, then auto-register
        setVipData({ nombre: data.vipData?.nombre || "", intentos: data.vipData?.intentos || 3 })
        setNombre(data.vipData?.nombre || "")
        setScreen("vip-welcome")
        return
      }

      // New user - show registration form
      setScreen("register")
    } catch {
      setError("Error de conexión. Intenta de nuevo.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleVipContinue = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dni, nombre: vipData?.nombre || nombre }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Error al registrar")
        return
      }
      sessionStorage.setItem("ruletaUser", JSON.stringify({
        dni,
        nombre: data.nombre,
        intentos: data.intentos,
        isVip: true,
      }))
      router.push("/ruleta")
    } catch {
      setError("Error de conexión. Intenta de nuevo.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nombre.trim()) return
    setIsLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dni, nombre, celular }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Error al registrar")
        return
      }
      sessionStorage.setItem("ruletaUser", JSON.stringify({
        dni,
        nombre: data.nombre,
        intentos: data.intentos,
        isVip: false,
      }))
      router.push("/ruleta")
    } catch {
      setError("Error de conexión. Intenta de nuevo.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="min-h-dvh overflow-hidden bg-white">
      <div className="min-h-dvh flex flex-col items-center justify-center p-4 relative overflow-hidden">


        {/* Floating petals */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-2xl pointer-events-none select-none"
            style={{
              left: `${15 + i * 15}%`,
              top: `${10 + (i % 3) * 30}%`,
            }}
            animate={{
              y: [0, -20, 0],
              rotate: [0, 15, -15, 0],
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: 4 + i * 0.5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.6,
            }}
          >
            {"🌸"}
          </motion.div>
        ))}

        <AnimatePresence mode="wait">
          {/* === SCREEN 1: DNI Input === */}
          {screen === "dni" && (
            <motion.div
              key="dni"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.5 }}
              className="relative z-10 w-full max-w-md"
            >
              {/* Logo */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="flex justify-center mb-6"
              >
                <Image
                  src="/images/logo.png"
                  alt="Podología Integral Esther Del Castillo"
                  width={280}
                  height={120}
                  className="object-contain"
                  priority
                />
              </motion.div>

              {/* Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="rounded-3xl p-8 shadow-xl"
                style={{
                  background: "linear-gradient(180deg, rgba(255,255,255,0.97) 0%, rgba(255,255,255,0.90) 100%)",
                  border: "1px solid rgba(11,107,96,0.12)",
                  backdropFilter: "blur(20px)",
                }}
              >
                <div className="text-center mb-8">
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="inline-block mb-3"
                  >
                    <span className="text-4xl">{"🌷"}</span>
                  </motion.div>
                  <h1
                    className="text-2xl font-bold font-serif tracking-tight"
                    style={{ color: "#0B6B60" }}
                  >
                    {"Mes de Mamá"}
                  </h1>
                  <p className="text-sm mt-2" style={{ color: "#6b7280" }}>
                    {"Gira la ruleta y gana un premio especial para mamá 🌸"}
                  </p>
                </div>

                <form onSubmit={handleDniSubmit} className="space-y-5">
                  <div>
                    <label
                      htmlFor="dni-input"
                      className="block text-xs font-semibold uppercase tracking-wider mb-2"
                      style={{ color: "#0B6B60" }}
                    >
                      Ingresa tu DNI para jugar
                    </label>
                    <input
                      id="dni-input"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={8}
                      value={dni}
                      onChange={(e) => setDni(e.target.value.replace(/\D/g, ""))}
                      placeholder="Ej: 09876543"
                      className="w-full px-4 py-3.5 rounded-xl text-lg font-medium text-center tracking-widest transition-all focus:ring-2 focus:ring-offset-1 outline-none"
                      style={{
                        backgroundColor: "rgba(11,107,96,0.04)",
                        border: "1.5px solid rgba(11,107,96,0.2)",
                        color: "#1a1a2e",
                      }}
                      disabled={isLoading}
                      autoComplete="off"
                    />
                    {dni.length > 0 && dni.length < 8 && (
                      <p className="text-xs mt-1.5" style={{ color: "#E85D5D" }}>
                        El DNI debe tener 8 dígitos
                      </p>
                    )}
                  </div>

                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-xl p-3 text-sm text-center"
                      style={{
                        backgroundColor: "rgba(232,93,93,0.1)",
                        color: "#E85D5D",
                        border: "1px solid rgba(232,93,93,0.2)",
                      }}
                    >
                      {error}
                    </motion.div>
                  )}

                  <motion.button
                    type="submit"
                    disabled={dni.length !== 8 || isLoading}
                    whileHover={{ scale: dni.length === 8 && !isLoading ? 1.02 : 1 }}
                    whileTap={{ scale: dni.length === 8 && !isLoading ? 0.98 : 1 }}
                    className="w-full py-3.5 rounded-xl font-semibold text-base transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center"
                    style={{
                      background:
                        dni.length === 8
                          ? "linear-gradient(135deg, #0B6B60 0%, #08524A 100%)"
                          : "linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)",
                      color: "#ffffff",
                      boxShadow: dni.length === 8 ? "0 4px 15px rgba(11,107,96,0.4)" : "none",
                    }}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Verificando...
                      </>
                    ) : (
                      "Ingresar para jugar"
                    )}
                  </motion.button>
                </form>
              </motion.div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="text-center text-xs mt-5"
                style={{ color: "rgba(107,114,128,0.6)" }}
              >
                {"Podología Integral Esther Del Castillo • Mes de Mamá 2026"}
              </motion.p>
            </motion.div>
          )}

          {/* === SCREEN 2: VIP Welcome === */}
          {screen === "vip-welcome" && vipData && (
            <motion.div
              key="vip"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.5 }}
              className="relative z-10 w-full max-w-md"
            >
              <motion.div
                className="rounded-3xl p-8 shadow-xl text-center"
                style={{
                  background: "linear-gradient(145deg, #0B6B60 0%, #08524A 50%, #064039 100%)",
                }}
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3, type: "spring" }}
                  className="text-6xl mb-4"
                >
                  {"👑"}
                </motion.div>
                <h2 className="text-2xl font-bold font-serif" style={{ color: "#F5D98E" }}>
                  ¡Qué alegría verte de nuevo!
                </h2>
                <p className="text-xl font-semibold mt-2" style={{ color: "#ffffff" }}>
                  {vipData.nombre || "Cliente VIP"} 🌸
                </p>
                <div
                  className="mt-4 rounded-2xl p-4"
                  style={{
                    background: "rgba(255,255,255,0.1)",
                    border: "1px solid rgba(245,217,142,0.3)",
                  }}
                >
                  <p className="text-sm" style={{ color: "rgba(255,255,255,0.8)" }}>
                    Como eres parte de la <strong style={{ color: "#F5D98E" }}>Familia Del Castillo</strong>, te hemos regalado
                  </p>
                  <p className="text-4xl font-bold mt-2" style={{ color: "#00BFA6" }}>
                    {vipData.intentos} INTENTOS
                  </p>
                  <p className="text-sm mt-1" style={{ color: "rgba(255,255,255,0.7)" }}>
                    en nuestra ruleta. ¡Mucha suerte!
                  </p>
                </div>

                {error && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-3 rounded-xl p-2 text-sm"
                    style={{ backgroundColor: "rgba(232,93,93,0.2)", color: "#fca5a5" }}
                  >
                    {error}
                  </motion.div>
                )}

                <motion.button
                  onClick={handleVipContinue}
                  disabled={isLoading}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="mt-6 w-full py-4 rounded-2xl font-bold text-lg cursor-pointer transition-all disabled:opacity-50 flex items-center justify-center"
                  style={{
                    background: "linear-gradient(135deg, #F5D98E 0%, #D4A844 100%)",
                    color: "#1a1a2e",
                    boxShadow: "0 6px 25px rgba(212,168,68,0.4)",
                  }}
                >
                  {isLoading ? (
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  ) : (
                    <span className="mr-2">{"🎰"}</span>
                  )}
                  {isLoading ? "Preparando..." : "Girar Ruleta"}
                </motion.button>
              </motion.div>
            </motion.div>
          )}

          {/* === SCREEN 3: New User Registration === */}
          {screen === "register" && (
            <motion.div
              key="register"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.5 }}
              className="relative z-10 w-full max-w-md"
            >
              <motion.div
                className="rounded-3xl p-8 shadow-xl"
                style={{
                  background: "linear-gradient(180deg, rgba(255,255,255,0.97) 0%, rgba(255,255,255,0.90) 100%)",
                  border: "1px solid rgba(11,107,96,0.12)",
                  backdropFilter: "blur(20px)",
                }}
              >
                <div className="text-center mb-6">
                  <span className="text-3xl">{"✨"}</span>
                  <h2 className="text-xl font-bold font-serif mt-2" style={{ color: "#0B6B60" }}>
                    ¡Bienvenido/a a Podología Del Castillo!
                  </h2>
                  <p className="text-sm mt-2" style={{ color: "#6b7280" }}>
                    Completa tus datos para habilitar tu <strong style={{ color: "#0B6B60" }}>Intento Gratis</strong> por el Mes de Mamá.
                  </p>
                </div>

                {/* DNI badge */}
                <div
                  className="flex items-center justify-center gap-2 mb-5 px-3 py-2 rounded-lg mx-auto w-fit"
                  style={{ backgroundColor: "rgba(11,107,96,0.08)", color: "#0B6B60" }}
                >
                  <span className="text-xs font-semibold">DNI:</span>
                  <span className="text-sm font-bold tracking-wider">{dni}</span>
                </div>

                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="nombre-input" className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "#0B6B60" }}>
                      Nombre completo
                    </label>
                    <input
                      id="nombre-input"
                      type="text"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      placeholder="Ej: María García"
                      className="w-full px-4 py-3 rounded-xl text-base transition-all focus:ring-2 focus:ring-offset-1 outline-none"
                      style={{
                        backgroundColor: "rgba(11,107,96,0.04)",
                        border: "1.5px solid rgba(11,107,96,0.2)",
                        color: "#1a1a2e",
                      }}
                      disabled={isLoading}
                    />
                  </div>
                  <div>
                    <label htmlFor="celular-input" className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "#0B6B60" }}>
                      Celular
                    </label>
                    <input
                      id="celular-input"
                      type="text"
                      inputMode="numeric"
                      value={celular}
                      onChange={(e) => setCelular(e.target.value.replace(/\D/g, ""))}
                      placeholder="Ej: 999888777"
                      maxLength={9}
                      className="w-full px-4 py-3 rounded-xl text-base transition-all focus:ring-2 focus:ring-offset-1 outline-none"
                      style={{
                        backgroundColor: "rgba(11,107,96,0.04)",
                        border: "1.5px solid rgba(11,107,96,0.2)",
                        color: "#1a1a2e",
                      }}
                      disabled={isLoading}
                    />
                  </div>

                  {error && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="rounded-xl p-3 text-sm text-center"
                      style={{ backgroundColor: "rgba(232,93,93,0.1)", color: "#E85D5D" }}
                    >
                      {error}
                    </motion.div>
                  )}

                  <motion.button
                    type="submit"
                    disabled={!nombre.trim() || isLoading}
                    whileHover={{ scale: nombre.trim() && !isLoading ? 1.02 : 1 }}
                    whileTap={{ scale: nombre.trim() && !isLoading ? 0.98 : 1 }}
                    className="w-full py-3.5 rounded-xl font-semibold text-base transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center"
                    style={{
                      background: nombre.trim()
                        ? "linear-gradient(135deg, #0B6B60 0%, #08524A 100%)"
                        : "linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)",
                      color: "#ffffff",
                      boxShadow: nombre.trim() ? "0 4px 15px rgba(11,107,96,0.4)" : "none",
                    }}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Registrando...
                      </>
                    ) : (
                      <>
                        <span className="mr-2">{"🎰"}</span>
                        Ir a la Ruleta
                      </>
                    )}
                  </motion.button>
                </form>

                <button
                  onClick={() => { setScreen("dni"); setError(null) }}
                  className="mt-4 w-full text-center text-xs underline cursor-pointer"
                  style={{ color: "#0B6B60" }}
                >
                  ← Volver
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  )
}
