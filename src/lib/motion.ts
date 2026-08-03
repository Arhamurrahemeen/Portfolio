// src/lib/motion.ts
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

export const staggerPhrase = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12, delayChildren: 0.05 },
  },
}

export const SPRING_SNAPPY = { stiffness: 300, damping: 20 }
