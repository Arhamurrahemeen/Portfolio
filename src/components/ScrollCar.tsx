import { useEffect, useRef, useState } from 'react'
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion'
import { SECTIONS } from '../content/sections'

// Softer than SPRING_SNAPPY — the car should glide down the lane, not snap.
const CAR_SPRING = { stiffness: 120, damping: 20 }
const BRAKE_MS = 400
const VELOCITY_STOP = 0.05
const MAX_LEAN = 8
// Half the CarSvg's 14px height. The car is centred on its `top` position via
// y: '-50%', so the wrapper that bounds its 0%-100% travel range has to inset
// by this much at both ends or the car hangs off the road's endpoints —
// visible at rest on page load.
const CAR_HALF_HEIGHT = 7

export function ScrollCar() {
  const reduceMotion = useReducedMotion() ?? false
  const { scrollYProgress } = useScroll()
  const smoothed = useSpring(scrollYProgress, CAR_SPRING)
  // Reduced motion still tracks position — the car is a progress indicator,
  // so hiding it would remove information rather than motion. It just stops
  // gliding, leaning and flashing.
  const progress = reduceMotion ? scrollYProgress : smoothed

  const velocity = useVelocity(progress)
  const [braking, setBraking] = useState(false)
  const wasMoving = useRef(false)
  const brakeTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useMotionValueEvent(velocity, 'change', (value) => {
    if (reduceMotion) return
    if (Math.abs(value) > VELOCITY_STOP) {
      wasMoving.current = true
      return
    }
    if (!wasMoving.current) return
    wasMoving.current = false
    setBraking(true)
    clearTimeout(brakeTimer.current)
    brakeTimer.current = setTimeout(() => setBraking(false), BRAKE_MS)
  })

  useEffect(() => () => clearTimeout(brakeTimer.current), [])

  const top = useTransform(progress, [0, 1], ['0%', '100%'])
  // Hooks always run; the reduced-motion branch is applied at the style site
  // below so the lean is dropped without conditionally calling a hook.
  // Input range is in fractions-of-page per second, NOT pixels: ±0.35 is about
  // 1500px/s on a page this length. A range like ±2 would need ~8500px/s and
  // the lean would never be visible.
  const rotate = useTransform(velocity, [-0.35, 0.35], [MAX_LEAN, -MAX_LEAN], { clamp: true })

  const [checkpoints, setCheckpoints] = useState<number[]>([])
  const [passedCount, setPassedCount] = useState(0)

  useEffect(() => {
    const measure = () => {
      const scrollable = document.body.scrollHeight - window.innerHeight
      if (scrollable <= 0) {
        setCheckpoints([])
        return
      }
      setCheckpoints(
        SECTIONS.map((section) => {
          const node = document.getElementById(section.id)
          return node ? Math.min(1, node.offsetTop / scrollable) : 0
        }),
      )
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  useMotionValueEvent(progress, 'change', (value) => {
    const count = checkpoints.filter((offset) => offset <= value).length
    setPassedCount((previous) => (previous === count ? previous : count))
  })

  return (
    // aria-hidden: the nav already announces position via aria-current.
    // Exposing this too would make a screen reader report it twice.
    // Hidden below lg — App.tsx only reserves the lane at lg and up, and a
    // car overlapping content is worse than no car.
    <div
      aria-hidden="true"
      className="hidden lg:block fixed right-5 top-24 bottom-8 w-6 pointer-events-none z-40"
    >
      <div className="absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 bg-[var(--color-border)]" />

      {/* The travel range is a pure percentage so Framer can interpolate it;
          the half-height inset lives on this wrapper instead. Do NOT fold the
          inset back into the transform as 'calc(100% - Npx)' — Framer cannot
          interpolate a px string against a calc() string and silently pins the
          value to the end of the range, which stops the car dead. The
          checkpoint ticks live in this same wrapper (not the outer div) so
          they share the car's coordinate space — otherwise the car and the
          final tick disagree by CAR_HALF_HEIGHT and the car stops short. */}
      <div
        className="absolute inset-x-0"
        style={{ top: CAR_HALF_HEIGHT, bottom: CAR_HALF_HEIGHT }}
      >
        {checkpoints.map((offset, index) => (
          <span
            key={SECTIONS[index].id}
            style={{ top: `${offset * 100}%` }}
            className={`absolute left-1/2 h-px w-1.5 -translate-x-1/2 ${
              index < passedCount ? 'bg-[var(--color-accent-500)]' : 'bg-[var(--color-border)]'
            }`}
          />
        ))}

        {/* x/y are Framer transforms, not Tailwind classes: a -translate-x-1/2
            class would be overwritten by Framer's inline transform. */}
        <motion.div
          style={{ top, rotate: reduceMotion ? 0 : rotate, x: '-50%', y: '-50%' }}
          className="absolute left-1/2"
        >
          <CarSvg braking={braking} />
        </motion.div>
      </div>
    </div>
  )
}

function CarSvg({ braking }: { braking: boolean }) {
  return (
    <svg width="24" height="14" viewBox="0 0 24 14" fill="none">
      <path
        d="M1.5 10h21V7.8c0-.9-.6-1.6-1.4-1.8L17 5l-3-2.4c-.4-.4-1-.6-1.5-.6h-4c-.7 0-1.3.35-1.65 1L5 5.6l-2.1.6c-.9.2-1.4.9-1.4 1.7z"
        fill="var(--color-fg)"
      />
      <circle cx="6" cy="11" r="2" fill="var(--color-fg)" />
      <circle cx="18" cy="11" r="2" fill="var(--color-fg)" />
      <circle
        cx="2.2"
        cy="8"
        r="0.9"
        fill={braking ? 'var(--color-accent-500)' : 'var(--color-border)'}
      />
    </svg>
  )
}
