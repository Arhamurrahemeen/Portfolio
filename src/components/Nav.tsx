import { useEffect, useRef, useState } from 'react'
import { SECTIONS, type SectionId } from '../content/sections'
import { SoundToggle } from './SoundToggle'
import { LiveTrace } from './LiveTrace'
import { playNote } from '../lib/audio'
import { pulseTrace } from '../lib/trace'

export function Nav() {
  const [active, setActive] = useState<SectionId>('hero')

  useEffect(() => {
    // IntersectionObserver reports only entries whose state CHANGED, so the
    // callback batch is not the set of currently-visible sections. Keep that
    // set ourselves across callbacks.
    const visible = new Set<string>()

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id)
          else visible.delete(entry.target.id)
        }
        // Sections render in SECTIONS order, so the earliest registry entry
        // that is currently intersecting is the topmost one on screen.
        const current = SECTIONS.find((section) => visible.has(section.id))
        if (current) setActive(current.id)
      },
      { rootMargin: '-20% 0px -70% 0px' },
    )

    for (const section of SECTIONS) {
      const node = document.getElementById(section.id)
      if (node) observer.observe(node)
    }

    // The last section can never reach the observer's trigger band: at maximum
    // scroll its top sits below 30% of the viewport unless it is taller than
    // the viewport itself. Without this, the final nav item never activates.
    const handleScroll = () => {
      const atBottom = window.innerHeight + window.scrollY >= document.body.scrollHeight - 2
      if (atBottom) setActive(SECTIONS[SECTIONS.length - 1].id)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  // Play the section's note when the active section changes. This piggybacks
  // on the observer above rather than adding a second one.
  //
  // Compare against the previous value rather than consuming a "first run"
  // boolean: StrictMode double-invokes effect setup on mount, and a boolean
  // guard is spent by the first invocation, letting the second fire a note on
  // page load. Both invocations see the same `active`, so this skips cleanly.
  const prevActive = useRef<SectionId | null>(null)
  const lastNoteAt = useRef(0)

  useEffect(() => {
    const previous = prevActive.current
    prevActive.current = active
    if (previous === null || previous === active) return

    // A fast scroll or a nav jump can change the active section several times
    // in quick succession; without a throttle that machine-guns.
    const now = performance.now()
    if (now - lastNoteAt.current < 120) return
    lastNoteAt.current = now

    const index = SECTIONS.findIndex((section) => section.id === active)
    playNote(index)
    // The trace pulses at the fraction of the line matching how far through
    // SECTIONS this change is — a real position, not decoration.
    pulseTrace(index / (SECTIONS.length - 1))
  }, [active])

  return (
    <nav aria-label="Sections" className="sticky top-0 z-50 backdrop-blur-md bg-[var(--color-bg)]/80">
      <div className="mx-auto max-w-5xl px-6 h-14 flex items-center gap-6">
        <ul className="flex items-center gap-6 overflow-x-auto py-2">
          {SECTIONS.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                data-hitbox
                data-no-ring
                aria-current={active === section.id ? 'true' : undefined}
                className={`text-sm whitespace-nowrap transition-colors rounded-[var(--radius-sm)] focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2 ${
                  active === section.id
                    ? 'text-[var(--color-fg)]'
                    : 'text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]'
                }`}
              >
                {section.label}
              </a>
            </li>
          ))}
        </ul>
        <SoundToggle />
      </div>
      <LiveTrace />
    </nav>
  )
}
