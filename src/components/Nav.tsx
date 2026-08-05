import { useEffect, useState } from 'react'
import { SECTIONS, type SectionId } from '../content/sections'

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

  return (
    <nav
      aria-label="Sections"
      className="sticky top-0 z-50 backdrop-blur-md bg-[var(--color-bg)]/80 border-b border-[var(--color-border)]"
    >
      <ul className="mx-auto max-w-5xl px-6 h-14 flex items-center gap-6 overflow-x-auto">
        {SECTIONS.map((section) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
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
    </nav>
  )
}
