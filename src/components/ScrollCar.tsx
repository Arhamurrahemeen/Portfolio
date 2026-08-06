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
import rx7 from '../assets/rx7-top.png'

// Softer than SPRING_SNAPPY — the car should glide down the lane, not snap.
const CAR_SPRING = { stiffness: 120, damping: 20 }
const BRAKE_MS = 400
const VELOCITY_STOP = 0.05
// The art is a top-down RX-7, so the tilt reads as a steering angle rather than
// a side-view body roll — it needs more travel than the old profile SVG did.
const MAX_LEAN = 12
// The image's natural aspect is 220x96, and it is rotated a quarter turn to
// point down the road, so this is its on-screen HEIGHT and 96/220 of it is the
// on-screen width (~45px inside a 56px road).
const CAR_LENGTH = 104
// The car is centred on its `top` position via y: '-50%', so the wrapper that
// bounds its 0%-100% travel range has to inset by half its length at both ends
// or the car hangs off the road's endpoints — visible at rest on page load.
const CAR_HALF_LENGTH = CAR_LENGTH / 2
// One dash + one gap = 24px. The centre line streams against the car's travel
// so the road reads as moving rather than as a static ruler.
const DASH_GRADIENT =
  'repeating-linear-gradient(to bottom, var(--color-border) 0 10px, transparent 10px 24px)'
const DASH_TRAVEL = 480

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
  // Pure px strings, for the same reason the travel range below is a pure
  // percentage — Framer cannot interpolate mixed CSS units.
  const dashOffset = useTransform(progress, [0, 1], ['0px', `${-DASH_TRAVEL}px`])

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
      className="hidden lg:block fixed right-5 top-24 bottom-8 w-14 pointer-events-none z-40"
    >
      <div className="absolute inset-0 rounded-[var(--radius-sm)] border-x border-[var(--color-border)] bg-[var(--color-bg-subtle)]" />

      {/* left-[calc(50%-1px)] rather than a -translate-x-1/2 class: this is a
          motion component, and a Tailwind transform utility on one of those is
          overwritten by Framer's own inline transform. */}
      <motion.div
        className="absolute inset-y-0 left-[calc(50%-1px)] w-0.5"
        style={{
          backgroundImage: DASH_GRADIENT,
          backgroundPositionY: reduceMotion ? 0 : dashOffset,
        }}
      />

      {/* The travel range is a pure percentage so Framer can interpolate it;
          the half-length inset lives on this wrapper instead. Do NOT fold the
          inset back into the transform as 'calc(100% - Npx)' — Framer cannot
          interpolate a px string against a calc() string and silently pins the
          value to the end of the range, which stops the car dead. The
          checkpoint markers live in this same wrapper (not the outer div) so
          they share the car's coordinate space — otherwise the car and the
          final marker disagree by CAR_HALF_LENGTH and the car stops short. */}
      <div
        className="absolute inset-x-0"
        style={{ top: CAR_HALF_LENGTH, bottom: CAR_HALF_LENGTH }}
      >
        {checkpoints.map((offset, index) => (
          <span
            key={SECTIONS[index].id}
            style={{ top: `${offset * 100}%` }}
            className={`absolute inset-x-1 h-0.5 ${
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
          <Car braking={braking} />
        </motion.div>
      </div>
    </div>
  )
}

function Car({ braking }: { braking: boolean }) {
  return (
    // The quarter turn lives here rather than on the motion value above,
    // because that one is zeroed under reduced motion — folding the two
    // together would leave the car driving sideways for those visitors.
    // Tailwind v4 emits this as the standalone `rotate` property, so it
    // composes with the parent's transform instead of replacing it.
    // Negative, not positive: the art's nose points left, and screen-space Y
    // grows downward, so a +90deg (clockwise) turn would aim it up the road.
    <div className="relative -rotate-90">
      {/* max-w-none: preflight caps images at 100% of their container, and
          this one is positioned in a box with no width of its own. */}
      <img src={rx7} alt="" width={CAR_LENGTH} className="block max-w-none" />
      {/* Brake light. The rear is the right edge before the quarter turn, and
          living inside the rotated wrapper means it tracks the car for free.
          The art is a flat PNG, so this is an overlay rather than a recolour. */}
      <div
        className="absolute top-1/2 -right-0.5 h-5 w-3 -translate-y-1/2 rounded-full bg-[var(--color-accent-500)] blur-[4px] transition-opacity duration-150"
        style={{ opacity: braking ? 1 : 0 }}
      />
    </div>
  )
}
