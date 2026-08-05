import { motion } from 'framer-motion'
import { Section } from './Section'
import { DragonCursorText } from './dragon-cursor/DragonCursorText'
import { fadeUp } from '../lib/motion'
import { STATS, type Stat } from '../content/data'

// One paragraph, not three: DragonCursorText renders a single <p> and binds
// pointerenter/leave to one container — stacked instances make the cursor
// flicker off in the gaps between them.
const ABOUT_TEXT =
  "My uncle used to turn circuit boards into things that actually did something. I was a kid, and I never got over it. That's why I chose Computer Systems Engineering instead of a pure software track — I didn't want to only write code, I wanted to give machines the ability to think. These days that means digital twins, AI hardware and robotics: the work that lives in the gap between the software and the thing it's actually controlling."

export function AboutSection() {
  return (
    <Section id="about" title="About">
      <motion.div variants={fadeUp} className="max-w-2xl mb-16">
        <DragonCursorText text={ABOUT_TEXT} />
      </motion.div>

      <motion.dl variants={fadeUp} className="flex flex-wrap gap-x-12 gap-y-8">
        {STATS.map((stat) => (
          <StatGauge key={stat.label} stat={stat} />
        ))}
      </motion.dl>
    </Section>
  )
}

// The "dashboard" convention from personality.md §2 — tabular numerals so
// digits don't jitter, a baseline rule, and a small-caps gauge label.
function StatGauge({ stat }: { stat: Stat }) {
  return (
    <div className="flex flex-col-reverse items-start gap-1">
      <dt className="text-xs uppercase tracking-wide text-[var(--color-fg-muted)]">
        {stat.label}
      </dt>
      <dd className="flex flex-col items-start gap-1 text-4xl font-semibold tabular-nums">
        {stat.value}
        <span aria-hidden="true" className="h-px w-8 bg-[var(--color-border)]" />
      </dd>
    </div>
  )
}
