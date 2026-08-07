import { useEffect, useRef } from 'react'
import { useLiveReducedMotion } from '../lib/motion'
import { onTracePulse } from '../lib/trace'

interface Pulse {
  xFraction: number
  born: number
  amp: number
}

const PULSE_LIFETIME_MS = 1600
const MAX_PULSES = 6

/**
 * The sitewide "live trace" signature — a thin line docked under the nav
 * that idles like a scope with no input, and pulses at the point on the
 * line matching how far through the page a section change happened (see
 * trace.ts and Nav.tsx). Purely visual: aria-hidden, the nav already
 * announces position.
 */
export function LiveTrace() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduceMotion = useLiveReducedMotion()
  const pulsesRef = useRef<Pulse[]>([])

  useEffect(() => onTracePulse((xFraction) => {
    pulsesRef.current = [...pulsesRef.current, { xFraction, born: performance.now(), amp: 12 }].slice(-MAX_PULSES)
  }), [])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let width = 0
    let height = 0
    let raf = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = rect.width
      height = rect.height
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    // Read once per (re)start, not per frame — getComputedStyle is not free.
    const traceColor = getComputedStyle(document.documentElement).getPropertyValue('--color-trace-dim').trim()

    const draw = (now: number) => {
      ctx.clearRect(0, 0, width, height)
      const midY = height / 2

      ctx.beginPath()
      const steps = Math.max(40, Math.floor(width / 6))
      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * width
        let y = midY

        if (!reduceMotion) y += Math.sin(x * 0.02 + now * 0.0012) * 1.1

        for (const pulse of pulsesRef.current) {
          const age = (now - pulse.born) / 1000
          if (age > PULSE_LIFETIME_MS / 1000) continue
          const dx = x - pulse.xFraction * width
          const envelope = Math.exp(-((dx / 46) ** 2)) * Math.exp(-age * 2.2)
          y -= Math.sin(dx * 0.14 - age * 14) * pulse.amp * envelope
        }

        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.strokeStyle = traceColor
      ctx.lineWidth = 1.4
      ctx.stroke()

      pulsesRef.current = pulsesRef.current.filter((pulse) => (now - pulse.born) < PULSE_LIFETIME_MS)

      // Reduced motion: keep redrawing only while a pulse is decaying (a
      // section change is still information, not decoration); otherwise
      // settle on the flat idle line and stop the loop.
      if (!reduceMotion || pulsesRef.current.length > 0) raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(raf)
    }
  }, [reduceMotion])

  return (
    <div aria-hidden="true" className="relative h-[22px] border-t border-b border-[var(--color-border)] bg-[var(--color-bg)]">
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  )
}
