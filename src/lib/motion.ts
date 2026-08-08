import { useEffect, useState } from 'react'

export const EASE = [0.16, 1, 0.3, 1] as const

export const DURATION = {
  fast: 0.15,
  base: 0.5,
  slow: 0.8,
}

export const DISTANCE = 24

export const fadeUp = {
  hidden: { opacity: 0, y: DISTANCE },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.base, ease: EASE },
  },
}

export const PHRASE_STAGGER = 0.12
export const PHRASE_DELAY = 0.05

export const staggerPhrase = {
  hidden: {},
  visible: {
    transition: { staggerChildren: PHRASE_STAGGER, delayChildren: PHRASE_DELAY },
  },
}

export const SPRING_SNAPPY = { type: 'spring', stiffness: 300, damping: 20 } as const

// Grids and lists read as "orderly" with an even, tighter stagger.
// staggerPhrase (0.12) is for phrase-like sequences — hero, section intros.
// See personality.md §1: the difference is deliberate, don't hand-tune per section.
export const GRID_STAGGER = 0.08

export const staggerContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: GRID_STAGGER },
  },
}

// Multiplies parallax distance, magnetic-pull distance, car-tilt rotation,
// repel-text push strength, and hitbox particle count/spread. One hardcoded
// knob (not exposed as UI) — see design doc §2/§6.
export const MOTION_ENERGY = 1

// framer-motion's own useReducedMotion() only reads the media query once at
// mount and never subscribes to changes, so a mid-session OS/DevTools toggle
// wouldn't be caught. This live version tracks it via a matchMedia `change`
// listener, with a lazy useState initializer so the first render already has
// the correct value (no flash of the wrong branch before the effect runs).
export function useLiveReducedMotion(): boolean {
  const query = '(prefers-reduced-motion: reduce)'
  const [reduce, setReduce] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const onChange = () => setReduce(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return reduce
}

// Below Tailwind's `sm` breakpoint (640px) — mirrors useLiveReducedMotion so
// a mid-session resize (rotation, DevTools) is caught, not just the initial read.
export function useIsMobile(): boolean {
  const query = '(max-width: 639px)'
  const [isMobile, setIsMobile] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const onChange = () => setIsMobile(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return isMobile
}
