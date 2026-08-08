import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { playHitbox } from '../lib/audio'
import { MOTION_ENERGY, useLiveReducedMotion } from '../lib/motion'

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
  const reduceMotion = useLiveReducedMotion()
  const [ring, setRing] = useState<Rect | null>(null)
  const [bursts, setBursts] = useState<Burst[]>([])
  // Tracks the currently-hovered hitbox element so scroll/resize can
  // recompute the ring without waiting for a fresh pointerover.
  const hoveredRef = useRef<HTMLElement | null>(null)

  // Click sound: wired regardless of reduced motion. audio.ts's delegated
  // pointerdown listener defers to this one for every [data-hitbox] element,
  // so if this effect bailed out under reduced motion those elements would
  // get no sound at all — only the burst/ring visuals below are motion-gated.
  useEffect(() => {
    const handleDown = (event: PointerEvent) => {
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-hitbox]')
      if (!target) return
      playHitbox()
      if (reduceMotion) return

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

    document.addEventListener('pointerdown', handleDown)
    return () => document.removeEventListener('pointerdown', handleDown)
  }, [reduceMotion])

  // Hover ring: purely visual, skipped under reduced motion. While hovering
  // a hitbox element, also recompute its position on scroll/resize (not just
  // fresh pointerover) so the ring doesn't detach from a moving element —
  // the listeners are attached only while something is hovered.
  useEffect(() => {
    if (reduceMotion) return

    const updateRingFor = (target: HTMLElement) => {
      const rect = target.getBoundingClientRect()
      setRing({ left: rect.left, top: rect.top, width: rect.width, height: rect.height })
    }

    const handleScrollOrResize = () => {
      if (hoveredRef.current) updateRingFor(hoveredRef.current)
    }

    const handleOver = (event: PointerEvent) => {
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-hitbox]')
      if (!target || target.closest('[data-no-ring]')) {
        if (hoveredRef.current) {
          hoveredRef.current = null
          setRing(null)
          window.removeEventListener('scroll', handleScrollOrResize)
          window.removeEventListener('resize', handleScrollOrResize)
        }
        return
      }
      if (!hoveredRef.current) {
        window.addEventListener('scroll', handleScrollOrResize, { passive: true })
        window.addEventListener('resize', handleScrollOrResize, { passive: true })
      }
      hoveredRef.current = target
      updateRingFor(target)
    }

    document.addEventListener('pointerover', handleOver)
    return () => {
      document.removeEventListener('pointerover', handleOver)
      window.removeEventListener('scroll', handleScrollOrResize)
      window.removeEventListener('resize', handleScrollOrResize)
      hoveredRef.current = null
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
