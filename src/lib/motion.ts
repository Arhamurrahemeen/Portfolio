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
