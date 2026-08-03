import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { fadeUp, staggerPhrase, SPRING_SNAPPY } from '../../lib/motion'
import { NetworkGraphic } from './NetworkGraphic'

const GRAPHIC_START_DELAY = 0.6 // seconds — lets the text phrase settle before the graphic draws in

export function HeroSection() {
  const reduceMotion = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )

  return (
    <section className="min-h-screen flex items-center">
      <div className="mx-auto max-w-5xl px-6 py-24 grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-12 items-center">
        <motion.div variants={staggerPhrase} initial="hidden" animate="visible">
          <motion.p
            variants={fadeUp}
            className="text-sm uppercase tracking-wide text-[var(--color-fg-muted)] mb-4"
          >
            Founder, OmniteX
          </motion.p>
          <motion.h1
            variants={fadeUp}
            className="text-4xl sm:text-5xl lg:text-6xl font-semibold leading-tight mb-6"
          >
            I build the intelligence behind machines that think.
          </motion.h1>
          <motion.p
            variants={fadeUp}
            className="text-lg text-[var(--color-fg-muted)] mb-8 max-w-xl"
          >
            Right now, that's TwinLab — industrial digital twins for factories that can't afford downtime.
          </motion.p>
          <motion.div variants={fadeUp} className="flex flex-wrap gap-4">
            <motion.a
              href="#about"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_SNAPPY}
              className="px-6 py-3 rounded-[var(--radius-md)] bg-[var(--color-primary-500)] text-white font-medium"
            >
              View TwinLab
            </motion.a>
            <motion.a
              href="#about"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_SNAPPY}
              className="px-6 py-3 rounded-[var(--radius-md)] border border-[var(--color-border)] font-medium"
            >
              See my work
            </motion.a>
          </motion.div>
        </motion.div>

        <div>
          <NetworkGraphic reduceMotion={reduceMotion} startDelay={GRAPHIC_START_DELAY} />
        </div>
      </div>
    </section>
  )
}
