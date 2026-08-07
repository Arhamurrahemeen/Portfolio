import { useState } from 'react'
import { motion } from 'framer-motion'
import { hasChosen, isMuted, setMuted, unlockAudio } from '../lib/audio'
import { useLiveReducedMotion } from '../lib/motion'

export function SoundToggle() {
  // Lazy initialisers: both read persisted state once, not on every render.
  const [muted, setMutedState] = useState(isMuted)
  const [pulsing, setPulsing] = useState(() => !hasChosen())
  const reduceMotion = useLiveReducedMotion()

  const toggle = () => {
    const next = !muted
    setMuted(next)
    setMutedState(next)
    // The invitation has been answered either way, so stop asking.
    setPulsing(false)
    if (!next) unlockAudio()
  }

  return (
    <button
      type="button"
      onClick={toggle}
      // Static label + aria-pressed, rather than a label that flips wording:
      // a toggle button should announce one action and its current state.
      aria-label="Mute sound effects"
      aria-pressed={muted}
      className="relative ml-auto shrink-0 p-2 rounded-[var(--radius-sm)] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] transition-colors focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2"
    >
      {pulsing &&
        (reduceMotion ? (
          // A ring looping forever is precisely what this preference exists to
          // stop, so the invitation becomes a static mark instead.
          <span
            aria-hidden="true"
            className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-[var(--color-accent-500)]"
          />
        ) : (
          <motion.span
            aria-hidden="true"
            className="absolute inset-1 rounded-full border border-[var(--color-accent-500)]"
            animate={{ opacity: [0.6, 0], scale: [1, 1.8] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
          />
        ))}

      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        className="relative"
      >
        <path d="M3 6h2.5L9 3v10L5.5 10H3z" fill="currentColor" />
        {muted ? (
          <path
            d="M11.5 6l3 4M14.5 6l-3 4"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M11.5 5.5a3.5 3.5 0 010 5"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
          />
        )}
      </svg>
    </button>
  )
}
