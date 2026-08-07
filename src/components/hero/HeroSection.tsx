import { useEffect, useState, type ReactNode } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { DURATION, EASE, MOTION_ENERGY, fadeUp, staggerPhrase } from '../../lib/motion'
import { useMagnetic } from '../../lib/magnetic'
import heroProcessor from '../../assets/hero-processor.png'

const HERO_WORD = 'THINK'

export function HeroSection() {
  // framer-motion's useReducedMotion() only reads the media query once at
  // mount and never subscribes to changes, so a mid-session OS/DevTools
  // toggle wouldn't be caught. Track it ourselves via a matchMedia `change`
  // listener instead — same fix applied in CustomCursor.tsx and HitboxLayer.tsx.
  const [reduceMotion, setReduceMotion] = useState(false)
  const { scrollY } = useScroll()
  const wordmarkY = useTransform(scrollY, (value) => value * 0.18 * MOTION_ENERGY)
  const imageY = useTransform(scrollY, (value) => value * -0.08 * MOTION_ENERGY)

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduceMotion(motionQuery.matches)
    const handleMotionChange = () => setReduceMotion(motionQuery.matches)
    motionQuery.addEventListener('change', handleMotionChange)
    return () => motionQuery.removeEventListener('change', handleMotionChange)
  }, [])

  return (
    <section id="hero" className="relative min-h-screen flex items-center overflow-hidden">
      {!reduceMotion && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-[var(--font-display)] font-extrabold leading-none text-[min(30vw,340px)] text-[oklch(90%_0.005_260_/_0.55)] select-none"
          style={{ y: wordmarkY }}
        >
          {HERO_WORD}
        </motion.span>
      )}

      <div className="relative w-full mx-auto max-w-5xl px-6 py-24 grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-12 items-center">
        <motion.div variants={staggerPhrase} initial="hidden" animate="visible">
          <motion.p variants={fadeUp} className="text-sm tracking-wide text-[var(--color-fg-muted)] mb-4">
            Founder, OmniteX
          </motion.p>
          <motion.h1
            variants={fadeUp}
            transition={{ duration: DURATION.slow, ease: EASE }}
            className="text-4xl sm:text-5xl lg:text-6xl font-semibold leading-tight mb-6"
          >
            I build the intelligence behind machines that think.
          </motion.h1>
          <motion.p variants={fadeUp} className="text-lg text-[var(--color-fg-muted)] mb-8 max-w-xl">
            Right now, that's TwinLab — industrial digital twins for factories that can't afford downtime.
          </motion.p>
          <motion.div variants={fadeUp} className="flex flex-wrap gap-4">
            <HeroCTA href="#twinlab" filled>
              View TwinLab
            </HeroCTA>
            <HeroCTA href="#projects">See my work</HeroCTA>
          </motion.div>
        </motion.div>

        <motion.div
          className="w-2/3 max-w-[280px] mx-auto lg:w-full lg:max-w-none"
          style={reduceMotion ? undefined : { y: imageY }}
        >
          <img src={heroProcessor} alt="" className="w-full h-auto" />
        </motion.div>
      </div>

      <ScrollCue reduceMotion={reduceMotion} />
    </section>
  )
}

function HeroCTA({ href, filled = false, children }: { href: string; filled?: boolean; children: ReactNode }) {
  const magnetic = useMagnetic()
  return (
    <motion.a
      ref={magnetic.ref}
      href={href}
      data-hitbox
      animate={magnetic.animate}
      transition={magnetic.transition}
      onPointerMove={magnetic.onPointerMove}
      onPointerLeave={magnetic.onPointerLeave}
      whileTap={{ scale: 0.96 }}
      className={
        filled
          ? 'px-6 py-3 rounded-[var(--radius-md)] bg-[var(--color-primary-500)] text-white font-medium focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2'
          : 'px-6 py-3 rounded-[var(--radius-md)] border border-[var(--color-border)] font-medium focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2'
      }
    >
      {children}
    </motion.a>
  )
}

function ScrollCue({ reduceMotion }: { reduceMotion: boolean }) {
  return (
    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
      <span className="text-[10px] uppercase tracking-[0.12em] text-[var(--color-fg-muted)]">Scroll</span>
      <span className="relative h-[22px] w-px bg-[var(--color-border)]">
        {!reduceMotion && (
          <span className="absolute left-1/2 -translate-x-1/2 h-2 w-px bg-[var(--color-fg-muted)] motion-safe:animate-[scroll-tick_1.8s_ease-in-out_infinite]" />
        )}
      </span>
    </div>
  )
}
