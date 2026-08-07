import { motion } from 'framer-motion'
import { Section } from './Section'
import { fadeUp } from '../lib/motion'
import { EXPERIENCE } from '../content/data'

export function ExperienceSection() {
  return (
    <Section id="experience" title="Experience">
      <ol className="max-w-[820px]">
        {EXPERIENCE.map((role) => (
          <motion.li
            key={`${role.org}-${role.title}`}
            variants={fadeUp}
            className="grid grid-cols-1 sm:grid-cols-[10rem_1fr] gap-2 sm:gap-8 py-6 border-t border-[var(--color-border)]"
          >
            <span className="text-sm tabular-nums text-[var(--color-fg-muted)] pt-0.5">
              {role.period}
            </span>
            <div>
              <h3 className="font-semibold">{role.title}</h3>
              <p className="text-sm text-[var(--color-fg-muted)] mb-2">{role.org}</p>
              <p className="text-sm">{role.description}</p>
            </div>
          </motion.li>
        ))}
      </ol>
    </Section>
  )
}
