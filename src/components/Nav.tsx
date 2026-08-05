import { useEffect, useState } from 'react'
import { SECTIONS, type SectionId } from '../content/sections'

export function Nav() {
  const [active, setActive] = useState<SectionId>('hero')

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        // Pick the entry closest to the top of the viewport among those
        // currently intersecting — with tall sections, several can intersect
        // at once and "last one wins" picks the wrong section on scroll up.
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible.length > 0) {
          setActive(visible[0].target.id as SectionId)
        }
      },
      { rootMargin: '-20% 0px -70% 0px' },
    )

    for (const section of SECTIONS) {
      const node = document.getElementById(section.id)
      if (node) observer.observe(node)
    }
    return () => observer.disconnect()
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
