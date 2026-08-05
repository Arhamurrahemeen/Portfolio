import { motion } from 'framer-motion'
import { Section } from './Section'
import { fadeUp } from '../lib/motion'

const STACK = ['ESP32', 'MQTT', 'InfluxDB', 'FastAPI']

export function TwinLabSection() {
  return (
    <Section id="twinlab" title="TwinLab" eyebrow="Flagship" className="bg-[var(--color-bg-subtle)]">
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
  )
}
