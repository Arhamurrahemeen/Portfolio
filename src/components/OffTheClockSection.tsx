import { motion } from 'framer-motion'
import { Section } from './Section'
import { fadeUp } from '../lib/motion'

const ROTATIONS = ['-1.5deg', '1deg']
const GAMES = ['Red Dead Redemption 2', 'Counter-Strike 2', 'Minecraft']
const EQ_HEIGHTS = [12, 20, 28, 16, 24]

export function OffTheClockSection() {
  return (
    <Section id="hobbies" title="Also true about me" eyebrow="Off the clock">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <motion.div
          variants={fadeUp}
          style={{ rotate: ROTATIONS[0] }}
          className="p-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg)]"
        >
          <h3 className="font-semibold mb-1">Lead Guitarist</h3>
          <p className="text-sm text-[var(--color-fg-muted)] mb-6">Firaaq</p>
          <EqualizerBars />
        </motion.div>

        <motion.div
          variants={fadeUp}
          style={{ rotate: ROTATIONS[1] }}
          className="p-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg)]"
        >
          <h3 className="font-semibold mb-1">Since I was a kid</h3>
          <p className="text-sm text-[var(--color-fg-muted)] mb-4">Click one.</p>
          <div className="flex flex-wrap gap-2">
            {GAMES.map((game) => (
              <button
                key={game}
                type="button"
                data-hitbox
                className="px-3 py-1.5 text-xs rounded-[var(--radius-sm)] border border-[var(--color-border)] focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2"
              >
                {game}
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </Section>
  )
}

// Always running, not hover-gated — Tailwind's motion-safe variant handles
// the reduced-motion fallback by never attaching the animation, leaving the
// bars at their static inline heights instead of an empty card.
function EqualizerBars() {
  return (
    <div className="flex items-end gap-1 h-8" aria-hidden="true">
      {EQ_HEIGHTS.map((height, index) => (
        <span
          key={index}
          className="w-1.5 origin-bottom bg-[var(--color-accent-500)] motion-safe:animate-[eq-bar_1s_ease-in-out_infinite]"
          style={{ height, animationDelay: `${index * 0.12}s` }}
        />
      ))}
    </div>
  )
}
