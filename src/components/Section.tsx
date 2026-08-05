import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { fadeUp, staggerContainer } from '../lib/motion'
import type { SectionId } from '../content/sections'

interface SectionProps {
  id: SectionId
  title: string
  eyebrow?: string
  children: ReactNode
  className?: string
}

export function Section({ id, title, eyebrow, children, className = '' }: SectionProps) {
  const reduceMotion = useReducedMotion() ?? false

  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={`scroll-mt-20 py-24 ${className}`}>
      <motion.div
        variants={staggerContainer}
        // Reduced motion: initial={false} + animate renders straight at the
        // visible state with no animation. Do NOT keep whileInView here —
        // it would hold children at `hidden` until the viewport trigger,
        // which is the flash-of-invisible-content this branch exists to avoid.
        initial={reduceMotion ? false : 'hidden'}
        {...(reduceMotion
          ? { animate: 'visible' as const }
          : { whileInView: 'visible' as const, viewport: { once: true, amount: 0.2 } })}
        className="mx-auto max-w-5xl px-6"
      >
        {eyebrow && (
          <motion.p
            variants={fadeUp}
            className="text-xs uppercase tracking-[0.12em] text-[var(--color-fg-muted)] mb-3"
          >
            {eyebrow}
          </motion.p>
        )}
        <motion.h2 id={`${id}-heading`} variants={fadeUp} className="text-3xl sm:text-4xl font-semibold mb-10">
          {title}
        </motion.h2>
        {children}
      </motion.div>
    </section>
  )
}
