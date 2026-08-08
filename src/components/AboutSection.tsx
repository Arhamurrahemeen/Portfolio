import { useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { RepelText } from './repel-text/RepelText'
import { STATS, type Stat } from '../content/data'
import { useLiveReducedMotion } from '../lib/motion'

const ABOUT_TEXT =
  "My uncle used to turn circuit boards into things that actually did something. I was a kid, and I never got over it. That's why I chose Computer Systems Engineering instead of a pure software track — I didn't want to only write code, I wanted to give machines the ability to think. These days that means digital twins, AI hardware and robotics: the work that lives in the gap between the software and the thing it's actually controlling."

// Stats reveal between these two points in the pin's scroll progress.
const COUNT_START = 0.3
const COUNT_END = 0.85

export function AboutSection() {
  const outerRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useLiveReducedMotion()
  const { scrollYProgress } = useScroll({ target: outerRef, offset: ['start start', 'end end'] })

  if (reduceMotion) {
    return (
      <section id="about" aria-labelledby="about-heading" className="scroll-mt-20 py-24">
        <div className="mx-auto max-w-5xl px-6">
          <h2 id="about-heading" className="text-3xl sm:text-4xl font-semibold mb-10">
            About
          </h2>
          <div className="max-w-2xl mb-16">
            <RepelText text={ABOUT_TEXT} />
          </div>
          <StatsRow allShown />
        </div>
      </section>
    )
  }

  return (
    <section id="about" aria-labelledby="about-heading" className="scroll-mt-20">
      <div ref={outerRef} className="relative h-[220vh]">
        <div className="sticky top-0 grid h-dvh grid-cols-1 sm:grid-cols-[120px_1fr] overflow-hidden bg-[var(--color-bg-subtle)] px-6">
          <MobileProgressBar progress={scrollYProgress} />
          <PinRail progress={scrollYProgress} />
          <div className="flex flex-col justify-center max-w-2xl">
            <h2 id="about-heading" className="text-3xl sm:text-4xl font-semibold mb-10">
              About
            </h2>
            <RepelText text={ABOUT_TEXT} className="text-base leading-6 mb-16" />
            <StatsRow progress={scrollYProgress} />
          </div>
        </div>
      </div>
    </section>
  )
}

// Compact stand-in for PinRail below `sm`, where the full vertical rail
// doesn't fit: a thin top progress bar instead of a 120px-wide column.
function MobileProgressBar({ progress }: { progress: MotionValue<number> }) {
  const scaleX = useTransform(progress, (value) => value)
  return (
    <motion.div
      aria-hidden="true"
      className="sm:hidden absolute top-0 left-0 right-0 h-0.5 origin-left bg-[var(--color-trace-dim)]"
      style={{ scaleX }}
    />
  )
}

function PinRail({ progress }: { progress: MotionValue<number> }) {
  const fillHeight = useTransform(progress, (value) => `${value * 100}%`)
  const [percent, setPercent] = useState(0)
  useMotionValueEvent(progress, 'change', (value) => setPercent(Math.round(value * 100)))

  return (
    <div className="hidden sm:flex flex-col items-center justify-between py-12">
      <span className="text-xs uppercase tracking-[0.12em] text-[var(--color-fg-muted)] [writing-mode:vertical-rl]">
        About — Pinned
      </span>
      <div className="relative w-0.5 flex-1 bg-[var(--color-border)]">
        <motion.div
          className="absolute bottom-0 left-0 w-full bg-[var(--color-trace-dim)]"
          style={{ height: fillHeight }}
        />
      </div>
      <span className="text-xs tabular-nums text-[var(--color-fg-muted)]">{percent}%</span>
    </div>
  )
}

function StatsRow({ progress, allShown = false }: { progress?: MotionValue<number>; allShown?: boolean }) {
  return (
    <dl className="flex flex-wrap gap-x-12 gap-y-8">
      {STATS.map((stat) => (
        <StatGauge key={stat.label} stat={stat} progress={progress} allShown={allShown} />
      ))}
    </dl>
  )
}

function StatGauge({
  stat,
  progress,
  allShown,
}: {
  stat: Stat
  progress?: MotionValue<number>
  allShown: boolean
}) {
  const numeric = Number.parseInt(stat.value, 10)
  // "1st" has no numeric value to count up through — it just reveals at the
  // same gate as the numeric stats instead of ticking through digits.
  const isNumeric = /^\d+$/.test(stat.value)
  const [display, setDisplay] = useState(allShown ? stat.value : isNumeric ? '0' : '')

  useMotionValueEvent(progress ?? { on: () => () => {} } as unknown as MotionValue<number>, 'change', (value) => {
    const gate = Math.min(1, Math.max(0, (value - COUNT_START) / (COUNT_END - COUNT_START)))
    if (!isNumeric) {
      setDisplay(gate > 0 ? stat.value : '')
      return
    }
    setDisplay(String(Math.round(numeric * gate)))
  })

  return (
    <div className="flex flex-col-reverse items-start gap-1">
      <dt className="text-xs uppercase tracking-wide text-[var(--color-fg-muted)]">{stat.label}</dt>
      <dd className="flex flex-col items-start gap-1 text-4xl font-medium font-[family-name:var(--font-mono)] tabular-nums">
        {display}
        <span aria-hidden="true" className="h-px w-8 bg-[var(--color-accent-500)]" />
      </dd>
    </div>
  )
}
