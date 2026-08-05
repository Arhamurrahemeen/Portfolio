import { motion, useReducedMotion } from 'framer-motion'
import { DURATION, EASE, PHRASE_DELAY, PHRASE_STAGGER, fadeUp, staggerPhrase, SPRING_SNAPPY } from '../../lib/motion'
import { NetworkGraphic } from './NetworkGraphic'

// The text phrase's slowest child is the headline (index 1, DURATION.slow) —
// it starts at PHRASE_DELAY + 1 * PHRASE_STAGGER and runs for DURATION.slow.
// Derived (not hardcoded) so it can't silently desync if those values change.
const HEADLINE_INDEX = 1
const GRAPHIC_START_DELAY = PHRASE_DELAY + HEADLINE_INDEX * PHRASE_STAGGER + DURATION.slow + 0.05

export function HeroSection() {
  const reduceMotion = useReducedMotion() ?? false

  return (
    <section id="hero" className="min-h-screen flex items-center">
      <div className="w-full mx-auto max-w-5xl px-6 py-24 grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-12 items-center">
        <motion.div variants={staggerPhrase} initial="hidden" animate="visible">
          <motion.p
            variants={fadeUp}
            className="text-sm tracking-wide text-[var(--color-fg-muted)] mb-4"
          >
            Founder, OmniteX
          </motion.p>
          <motion.h1
            variants={fadeUp}
            transition={{ duration: DURATION.slow, ease: EASE }}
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
              href="#twinlab"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_SNAPPY}
              className="px-6 py-3 rounded-[var(--radius-md)] bg-[var(--color-primary-500)] text-white font-medium focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2"
            >
              View TwinLab
            </motion.a>
            <motion.a
              href="#projects"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_SNAPPY}
              className="px-6 py-3 rounded-[var(--radius-md)] border border-[var(--color-border)] font-medium focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2"
            >
              See my work
            </motion.a>
          </motion.div>
        </motion.div>

        <div className="w-2/3 max-w-[280px] mx-auto lg:w-full lg:max-w-none">
          <NetworkGraphic reduceMotion={reduceMotion} startDelay={GRAPHIC_START_DELAY} />
        </div>
      </div>
    </section>
  )
}
