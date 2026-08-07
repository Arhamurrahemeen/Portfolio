import type { CSSProperties } from 'react'
import { motion } from 'framer-motion'
import { Section } from './Section'
import { fadeUp } from '../lib/motion'

const STACK = ['ESP32', 'MQTT', 'InfluxDB', 'FastAPI']

// TwinLab is the one deliberately inverted section (design doc §5.3) — fixed
// dark values via scoped custom properties, not the removed
// prefers-color-scheme swap, so it stays dark regardless of system theme.
// Scoping --color-fg-muted/--color-border here means Section's eyebrow and
// the stack pills below pick up the dark values automatically.
const DARK_SECTION_VARS = {
  background: 'oklch(14% 0.005 260)',
  color: 'oklch(98% 0.003 260)',
  '--color-fg-muted': 'oklch(68% 0.007 260)',
  '--color-border': 'oklch(32% 0.007 260)',
} as CSSProperties

export function TwinLabSection() {
  return (
    <div className="relative overflow-hidden" style={DARK_SECTION_VARS}>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -right-10 font-[family-name:var(--font-display)] text-[min(30vw,320px)] font-extrabold leading-none opacity-5 select-none"
      >
        TWIN
      </span>
      <Section id="twinlab" title="TwinLab" eyebrow="Flagship" className="relative">
        <motion.p
          variants={fadeUp}
          className="text-2xl sm:text-3xl font-medium leading-snug max-w-3xl mb-8 border-l-2 border-[var(--color-accent-500)] pl-6"
        >
          We put a sensor on your highest-cost asset and WhatsApp you before it
          fails or gets stolen — starting with generators.
        </motion.p>

        <motion.p variants={fadeUp} className="text-lg text-[var(--color-fg-muted)] max-w-2xl mb-8">
          Industrial IoT digital twins and predictive maintenance for operations
          that can't afford downtime. Two variants run on the same engine:
          TwinLab Pro for SME factories and asset-heavy operations, and TwinLab
          Edu for engineering universities.
        </motion.p>

        <motion.ul variants={fadeUp} className="flex flex-wrap gap-2 mb-8" aria-label="Technology stack">
          {STACK.map((item) => (
            <li
              key={item}
              className="px-3 py-1 text-sm rounded-[var(--radius-sm)] border border-[var(--color-border)] text-[var(--color-fg-muted)]"
            >
              {item}
            </li>
          ))}
        </motion.ul>

        <motion.p variants={fadeUp} className="text-sm text-[var(--color-fg-muted)]">
          Pilot sequence in progress.
        </motion.p>
      </Section>
    </div>
  )
}
