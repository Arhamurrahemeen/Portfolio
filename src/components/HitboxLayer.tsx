import { useEffect, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { playHitbox } from '../lib/audio'
import { MOTION_ENERGY } from '../lib/motion'

interface Rect {
  left: number
  top: number
  width: number
  height: number
}

interface Particle {
  id: number
  angle: number
  distance: number
  color: string
}

interface Burst {
  id: number
  x: number
  y: number
  particles: Particle[]
}

let nextId = 0

export function HitboxLayer() {
  // framer-motion's useReducedMotion() only reads the media query once at
  // mount and never subscribes to changes, so a mid-session OS/DevTools
  // toggle wouldn't be caught (same bug fixed in CustomCursor). Track it
  // ourselves via a matchMedia `change` listener instead.
  const [reduceMotion, setReduceMotion] = useState(false)
  const [ring, setRing] = useState<Rect | null>(null)
  const [bursts, setBursts] = useState<Burst[]>([])

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduceMotion(motionQuery.matches)
    const handleMotionChange = () => setReduceMotion(motionQuery.matches)
    motionQuery.addEventListener('change', handleMotionChange)
    return () => motionQuery.removeEventListener('change', handleMotionChange)
  }, [])

  useEffect(() => {
    if (reduceMotion) return

    const handleOver = (event: PointerEvent) => {
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-hitbox]')
      if (!target) {
        setRing(null)
        return
      }
      const rect = target.getBoundingClientRect()
      setRing({ left: rect.left, top: rect.top, width: rect.width, height: rect.height })
    }

    const handleDown = (event: PointerEvent) => {
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-hitbox]')
      if (!target) return
      playHitbox()

      const count = Math.round((5 + Math.random() * 7) * MOTION_ENERGY)
      const particles: Particle[] = Array.from({ length: count }, () => ({
        id: nextId++,
        angle: Math.random() * Math.PI * 2,
        distance: (12 + Math.random() * 16) * MOTION_ENERGY,
        color: Math.random() > 0.5 ? 'var(--color-accent-500)' : 'var(--color-fg)',
      }))
      const burstId = nextId++
      setBursts((prev) => [...prev, { id: burstId, x: event.clientX, y: event.clientY, particles }])
      setTimeout(() => {
        setBursts((prev) => prev.filter((burst) => burst.id !== burstId))
      }, 500)
    }

    document.addEventListener('pointerover', handleOver)
    document.addEventListener('pointerdown', handleDown)
    return () => {
      document.removeEventListener('pointerover', handleOver)
      document.removeEventListener('pointerdown', handleDown)
    }
  }, [reduceMotion])

  if (reduceMotion) return null

  return createPortal(
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[190]">
      {ring && (
        <div
          className="absolute rounded-[var(--radius-sm)] border-2 border-[var(--color-accent-500)] transition-[left,top,width,height] duration-150"
          style={{
            left: ring.left - 4,
            top: ring.top - 4,
            width: ring.width + 8,
            height: ring.height + 8,
            transitionTimingFunction: 'steps(3)',
          }}
        />
      )}
      {bursts.map((burst) => (
        <div key={burst.id} style={{ position: 'absolute', left: burst.x, top: burst.y }}>
          {burst.particles.map((particle) => (
            <span
              key={particle.id}
              className="absolute h-[5px] w-[5px] animate-[hitbox-burst_0.5s_ease-out_forwards]"
              style={
                {
                  backgroundColor: particle.color,
                  '--burst-x': `${Math.cos(particle.angle) * particle.distance}px`,
                  '--burst-y': `${Math.sin(particle.angle) * particle.distance}px`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      ))}
    </div>,
    document.body,
  )
}
