import { useEffect, useRef, useState } from 'react'
import { motion, useSpring, useTransform } from 'framer-motion'
import { Section } from './Section'
import { fadeUp } from '../lib/motion'
import { pointerX, pointerY } from '../lib/pointer'
import rx7 from '../assets/rx7-top.png'

const ROTATIONS = ['-1.5deg', '1deg', '-0.5deg']
const GAMES = ['Red Dead Redemption 2', 'Counter-Strike 2', 'Minecraft']
const EQ_HEIGHTS = [12, 20, 28, 16, 24]

export function OffTheClockSection() {
  return (
    <Section id="hobbies" title="Also true about me" eyebrow="Off the clock">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <motion.div
          variants={fadeUp}
          style={{ rotate: ROTATIONS[0] }}
          className="p-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg)]"
        >
          <h3 className="font-semibold mb-1">Lead Guitarist</h3>
          <p className="text-sm text-[var(--color-fg-muted)] mb-6">Firaaq</p>
          <EqualizerBars />
        </motion.div>

        <motion.div variants={fadeUp} style={{ rotate: ROTATIONS[1] }}>
          <TiltCard />
        </motion.div>

        <motion.div
          variants={fadeUp}
          style={{ rotate: ROTATIONS[2] }}
          className="p-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg)]"
        >
          <h3 className="font-semibold mb-1">Since I was a kid</h3>
          <p className="text-sm text-[var(--color-fg-muted)] mb-4">Click one.</p>
          <div className="flex flex-wrap gap-2">
            {GAMES.map((game) => (
              <button
                key={game}
                type="button"
                data-hitbox
                className="px-3 py-1.5 text-xs rounded-[var(--radius-sm)] border border-[var(--color-border)] focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2"
              >
                {game}
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </Section>
  )
}

// Always running, not hover-gated — Tailwind's motion-safe variant handles
// the reduced-motion fallback by never attaching the animation, leaving the
// bars at their static inline heights instead of an empty card.
function EqualizerBars() {
  return (
    <div className="flex items-end gap-1 h-8" aria-hidden="true">
      {EQ_HEIGHTS.map((height, index) => (
        <span
          key={index}
          className="w-1.5 origin-bottom bg-[var(--color-accent-500)] motion-safe:animate-[eq-bar_1s_ease-in-out_infinite]"
          style={{ height, animationDelay: `${index * 0.12}s` }}
        />
      ))}
    </div>
  )
}

function TiltCard() {
  const ref = useRef<HTMLDivElement>(null)
  // framer-motion's useReducedMotion() only reads the media query once at
  // mount and never subscribes to changes, so a mid-session OS/DevTools
  // toggle wouldn't be caught. Track it ourselves via a matchMedia `change`
  // listener instead — same pattern as CustomCursor.
  const [reduceMotion, setReduceMotion] = useState(false)
  const [hovering, setHovering] = useState(false)

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduceMotion(motionQuery.matches)
    const handleMotionChange = () => setReduceMotion(motionQuery.matches)
    motionQuery.addEventListener('change', handleMotionChange)
    return () => motionQuery.removeEventListener('change', handleMotionChange)
  }, [])

  const rotateX = useTransform(pointerY, (value) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect || !hovering) return 0
    const relative = (value - (rect.top + rect.height / 2)) / (rect.height / 2)
    return relative * -8
  })
  const rotateY = useTransform(pointerX, (value) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect || !hovering) return 0
    const relative = (value - (rect.left + rect.width / 2)) / (rect.width / 2)
    return relative * 8
  })
  const springRotateX = useSpring(rotateX, { stiffness: 200, damping: 20 })
  const springRotateY = useSpring(rotateY, { stiffness: 200, damping: 20 })

  return (
    <motion.div
      ref={ref}
      onPointerEnter={() => setHovering(true)}
      onPointerLeave={() => setHovering(false)}
      style={
        reduceMotion
          ? undefined
          : { transformPerspective: 600, rotateX: springRotateX, rotateY: springRotateY }
      }
      className="p-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg)] flex flex-col items-center"
    >
      <h3 className="self-start font-semibold mb-4">Mazda RX-7</h3>
      <img src={rx7} alt="Arham's Mazda RX-7" className="w-full max-w-[220px]" />
    </motion.div>
  )
}
