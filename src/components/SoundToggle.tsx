import { useState } from 'react'
import { isMuted, setMuted } from '../lib/audio'

export function SoundToggle() {
  // Lazy initialiser: reads the persisted flag once, not on every render.
  const [muted, setMutedState] = useState(isMuted)

  const toggle = () => {
    const next = !muted
    setMuted(next)
    setMutedState(next)
  }

  return (
    <button
      type="button"
      onClick={toggle}
      // Static label + aria-pressed, rather than a label that flips wording:
      // a toggle button should announce one action and its current state.
      aria-label="Mute sound effects"
      aria-pressed={muted}
      className="ml-auto shrink-0 p-2 rounded-[var(--radius-sm)] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] transition-colors focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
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
