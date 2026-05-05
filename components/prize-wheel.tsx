"use client"

import { useRef, useEffect, useState, useCallback } from "react"

export interface PrizeSegment {
  id: number
  nombre: string
  color: string
}

interface PrizeWheelProps {
  premios: PrizeSegment[]
  onSpinEnd: (premioIndex: number) => void
  targetIndex: number | null
  isSpinning: boolean
}

export default function PrizeWheel({ premios, onSpinEnd, targetIndex, isSpinning }: PrizeWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [rotation, setRotation] = useState(0)
  const animationRef = useRef<number | null>(null)
  const currentRotationRef = useRef(0)

  const wrapText = (ctx: CanvasRenderingContext2D, text: string, maxWidth: number, fontSize: number): string[] => {
    ctx.font = `bold ${fontSize}px Geist, sans-serif`
    const words = text.split(" ")
    const lines: string[] = []
    let currentLine = ""

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word
      const metrics = ctx.measureText(testLine)
      if (metrics.width > maxWidth && currentLine) {
        lines.push(currentLine)
        currentLine = word
      } else {
        currentLine = testLine
      }
    }
    if (currentLine) lines.push(currentLine)
    return lines.slice(0, 3) // Max 3 lines
  }

  const drawWheel = useCallback(
    (ctx: CanvasRenderingContext2D, size: number, rot: number) => {
      if (premios.length === 0) return

      const center = size / 2
      const radius = center - 14
      const numSegments = premios.length
      const segmentAngle = (2 * Math.PI) / numSegments

      ctx.clearRect(0, 0, size, size)

      // Outer glow
      ctx.save()
      ctx.beginPath()
      ctx.arc(center, center, radius + 10, 0, 2 * Math.PI)
      ctx.shadowColor = "#0B6B60"
      ctx.shadowBlur = 25
      ctx.fillStyle = "rgba(11, 107, 96, 0.12)"
      ctx.fill()
      ctx.restore()

      // Outer ring - gold border
      ctx.save()
      const outerGrad = ctx.createLinearGradient(0, 0, size, size)
      outerGrad.addColorStop(0, "#d4a844")
      outerGrad.addColorStop(0.3, "#f5d98e")
      outerGrad.addColorStop(0.5, "#d4a844")
      outerGrad.addColorStop(0.7, "#f5d98e")
      outerGrad.addColorStop(1, "#d4a844")
      ctx.beginPath()
      ctx.arc(center, center, radius + 7, 0, 2 * Math.PI)
      ctx.fillStyle = outerGrad
      ctx.fill()
      ctx.restore()

      // Inner circle border
      ctx.save()
      ctx.beginPath()
      ctx.arc(center, center, radius + 3, 0, 2 * Math.PI)
      ctx.fillStyle = "#1a1a2e"
      ctx.fill()
      ctx.restore()

      // Draw segments
      for (let i = 0; i < numSegments; i++) {
        const startAngle = rot + i * segmentAngle - Math.PI / 2
        const endAngle = startAngle + segmentAngle

        // Segment fill
        ctx.save()
        ctx.beginPath()
        ctx.moveTo(center, center)
        ctx.arc(center, center, radius, startAngle, endAngle)
        ctx.closePath()

        const grad = ctx.createRadialGradient(center, center, 0, center, center, radius)
        const baseColor = premios[i].color
        grad.addColorStop(0, lightenColor(baseColor, 35))
        grad.addColorStop(0.35, baseColor)
        grad.addColorStop(1, darkenColor(baseColor, 25))
        ctx.fillStyle = grad
        ctx.fill()

        // Inner shadow overlay
        ctx.beginPath()
        ctx.moveTo(center, center)
        ctx.arc(center, center, radius, startAngle, endAngle)
        ctx.closePath()
        const innerShadow = ctx.createRadialGradient(center, center, radius * 0.5, center, center, radius)
        innerShadow.addColorStop(0, "rgba(0,0,0,0)")
        innerShadow.addColorStop(1, "rgba(0,0,0,0.18)")
        ctx.fillStyle = innerShadow
        ctx.fill()
        ctx.restore()

        // Segment border lines
        ctx.save()
        ctx.beginPath()
        ctx.moveTo(center, center)
        ctx.lineTo(center + radius * Math.cos(startAngle), center + radius * Math.sin(startAngle))
        ctx.strokeStyle = "rgba(255,255,255,0.4)"
        ctx.lineWidth = 1.5
        ctx.stroke()
        ctx.restore()

        // Text on segment
        ctx.save()
        const textAngle = startAngle + segmentAngle / 2
        
        // Translate to center and rotate pointing outwards along the segment
        ctx.translate(center, center)
        ctx.rotate(textAngle)

        // Prize name
        ctx.fillStyle = "#ffffff"
        ctx.textAlign = "left"
        ctx.textBaseline = "middle"
        ctx.shadowColor = "rgba(0,0,0,0.6)"
        ctx.shadowBlur = 3

        const fontSize = Math.round(size * 0.020)
        // With radial text, we have more room along the radius
        const maxTextWidth = radius * 0.65 
        const lines = wrapText(ctx, premios[i].nombre, maxTextWidth, fontSize)

        ctx.font = `bold ${fontSize}px Geist, sans-serif`
        const lineHeight = fontSize * 1.2
        const totalHeight = lines.length * lineHeight
        const startY = -totalHeight / 2
        
        // Start text a bit away from the center
        const textStartX = radius * 0.20

        lines.forEach((line, idx) => {
          ctx.fillText(line, textStartX, startY + idx * lineHeight + lineHeight / 2)
        })
        ctx.restore()
      }

      // Decorative dots on outer ring
      ctx.save()
      const numDots = 40
      for (let i = 0; i < numDots; i++) {
        const angle = (i / numDots) * 2 * Math.PI
        const dotX = center + (radius + 5) * Math.cos(angle)
        const dotY = center + (radius + 5) * Math.sin(angle)
        ctx.beginPath()
        ctx.arc(dotX, dotY, 2.2, 0, 2 * Math.PI)
        ctx.fillStyle = i % 2 === 0 ? "#f5d98e" : "#ffffff"
        ctx.fill()
      }
      ctx.restore()

      // Center hub
      ctx.save()
      const hubGrad = ctx.createRadialGradient(center, center, 0, center, center, radius * 0.14)
      hubGrad.addColorStop(0, "#f5d98e")
      hubGrad.addColorStop(0.5, "#d4a844")
      hubGrad.addColorStop(1, "#a07830")
      ctx.beginPath()
      ctx.arc(center, center, radius * 0.14, 0, 2 * Math.PI)
      ctx.fillStyle = hubGrad
      ctx.fill()

      // Inner hub
      const innerHubGrad = ctx.createRadialGradient(center, center, 0, center, center, radius * 0.10)
      innerHubGrad.addColorStop(0, "#0B6B60")
      innerHubGrad.addColorStop(1, "#064039")
      ctx.beginPath()
      ctx.arc(center, center, radius * 0.10, 0, 2 * Math.PI)
      ctx.fillStyle = innerHubGrad
      ctx.fill()

      // Center text
      ctx.fillStyle = "#ffffff"
      ctx.font = `bold ${Math.round(size * 0.024)}px Geist, sans-serif`
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.shadowColor = "rgba(0,0,0,0)"
      ctx.shadowBlur = 0
      ctx.fillText("PDC", center, center)
      ctx.restore()
    },
    [premios],
  )

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    const displaySize = canvas.clientWidth
    canvas.width = displaySize * dpr
    canvas.height = displaySize * dpr
    ctx.scale(dpr, dpr)

    drawWheel(ctx, displaySize, rotation)
  }, [rotation, drawWheel])

  useEffect(() => {
    if (!isSpinning || targetIndex === null || premios.length === 0) return

    const segmentAngle = 360 / premios.length
    const targetDegrees = 360 - targetIndex * segmentAngle - segmentAngle / 2
    const totalRotation = 360 * 10 + targetDegrees // 10 full spins + target
    const startRotation = currentRotationRef.current
    const endRotation = startRotation + totalRotation
    const duration = 6000
    const startTime = performance.now()

    const animate = (time: number) => {
      const elapsed = time - startTime
      const progress = Math.min(elapsed / duration, 1)
      // Dramatic cubic ease-out with extra slowdown at the end
      const eased = 1 - Math.pow(1 - progress, 4.5)
      const currentDeg = startRotation + (endRotation - startRotation) * eased
      const currentRad = (currentDeg * Math.PI) / 180

      setRotation(currentRad)
      currentRotationRef.current = currentDeg

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate)
      } else {
        onSpinEnd(targetIndex)
      }
    }

    animationRef.current = requestAnimationFrame(animate)

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
    }
  }, [isSpinning, targetIndex, onSpinEnd, premios.length])

  return (
    <div className="relative">
      {/* Pointer at top */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-10">
        <svg width="36" height="40" viewBox="0 0 36 40" className="drop-shadow-lg">
          <defs>
            <linearGradient id="pointerGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#f5d98e" />
              <stop offset="100%" stopColor="#d4a844" />
            </linearGradient>
          </defs>
          <polygon points="18,38 4,8 32,8" fill="url(#pointerGrad)" stroke="#a07830" strokeWidth="1.5" />
          <circle cx="18" cy="14" r="4" fill="#0B6B60" />
        </svg>
      </div>

      <canvas
        ref={canvasRef}
        className="w-[340px] h-[340px] sm:w-[420px] sm:h-[420px] md:w-[480px] md:h-[480px]"
        style={{ borderRadius: "50%" }}
      />
    </div>
  )
}

function lightenColor(hex: string, percent: number): string {
  const num = parseInt(hex.replace("#", ""), 16)
  const r = Math.min(255, (num >> 16) + Math.round(2.55 * percent))
  const g = Math.min(255, ((num >> 8) & 0x00ff) + Math.round(2.55 * percent))
  const b = Math.min(255, (num & 0x0000ff) + Math.round(2.55 * percent))
  return `rgb(${r},${g},${b})`
}

function darkenColor(hex: string, percent: number): string {
  const num = parseInt(hex.replace("#", ""), 16)
  const r = Math.max(0, (num >> 16) - Math.round(2.55 * percent))
  const g = Math.max(0, ((num >> 8) & 0x00ff) - Math.round(2.55 * percent))
  const b = Math.max(0, (num & 0x0000ff) - Math.round(2.55 * percent))
  return `rgb(${r},${g},${b})`
}
