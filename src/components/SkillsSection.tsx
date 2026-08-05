import { motion } from 'framer-motion'
import { Section } from './Section'
import { fadeUp } from '../lib/motion'

const DOMAINS = [
  {
    name: 'Full-stack',
    items: ['React', 'Node.js', 'FastAPI', 'MongoDB', 'PostgreSQL'],
  },
  {
    name: 'Embedded & IoT',
    items: ['ESP32', 'STM32', 'Raspberry Pi', 'MQTT', 'Sensor interfacing'],
  },
  {
    name: 'AI & ML',
    items: ['Gemini', 'OpenAI Agent SDK', 'Claude SDK', 'MCP', 'Signal processing'],
  },
]

const SUPPORTING = ['CUDA & OpenMPI', 'Active Directory & Cisco', 'Docker', 'InfluxDB', 'Git']

export function SkillsSection() {
  return (
    <Section id="skills" title="Skills">
      <motion.p variants={fadeUp} className="text-lg max-w-2xl mb-12">
        Three domains that only matter to me where they overlap — that overlap
        is giving hardware the ability to think.
      </motion.p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-12">
        {DOMAINS.map((domain) => (
          <motion.div key={domain.name} variants={fadeUp}>
            <h3
              id={`skills-${domain.name.replace(/\W+/g, '-').toLowerCase()}`}
              className="text-sm uppercase tracking-wide text-[var(--color-accent-text)] mb-3"
            >
              {domain.name}
            </h3>
            {/* A bare <ul> announces as "list, 5 items" with no context —
                point it at the heading that already names the domain. */}
            <ul
              aria-labelledby={`skills-${domain.name.replace(/\W+/g, '-').toLowerCase()}`}
              className="space-y-1"
            >
              {domain.items.map((item) => (
                <li key={item} className="text-sm text-[var(--color-fg-muted)]">
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>

      <motion.div variants={fadeUp} className="pt-6 border-t border-[var(--color-border)]">
        <p className="text-xs uppercase tracking-wide text-[var(--color-fg-muted)] mb-2">
          Also
        </p>
        <p className="text-sm text-[var(--color-fg-muted)]">{SUPPORTING.join(' · ')}</p>
      </motion.div>
    </Section>
  )
}
