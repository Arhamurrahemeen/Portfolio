import { useLayoutEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { PROJECTS, type Project } from '../content/data'
import { useIsMobile, useLiveReducedMotion } from '../lib/motion'

export function ProjectsSection() {
  const outerRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const trackViewportRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useLiveReducedMotion()
  const isMobile = useIsMobile()
  const [scrollDistance, setScrollDistance] = useState(0)

  useLayoutEffect(() => {
    if (reduceMotion) return
    const track = trackRef.current
    if (!track) return
    // Desktop measures against the window since the track scrolls the full
    // viewport width; mobile measures against its own viewport wrapper,
    // which is shorter than the window by the heading's height above it.
    const measure = () => {
      const distance = isMobile
        ? Math.max(0, track.scrollHeight - (trackViewportRef.current?.clientHeight ?? 0))
        : Math.max(0, track.scrollWidth - window.innerWidth)
      setScrollDistance(distance)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(track)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [reduceMotion, isMobile])

  const { scrollYProgress } = useScroll({ target: outerRef, offset: ['start start', 'end end'] })
  const translate = useTransform(scrollYProgress, [0, 1], [0, -scrollDistance])

  if (reduceMotion) {
    return (
      <section id="projects" aria-labelledby="projects-heading" className="scroll-mt-20 py-24">
        <div className="mx-auto max-w-5xl px-6">
          <Heading />
          <div className="flex flex-wrap gap-6 mt-10">
            {PROJECTS.map((project) => (
              <ProjectCard key={project.name} project={project} />
            ))}
          </div>
        </div>
      </section>
    )
  }

  // Below sm, the horizontal filmstrip doesn't fit — same pin-and-translate
  // mechanic as desktop, rotated to the vertical axis: the screen stays put
  // while the card track slides up as you swipe, instead of sideways.
  if (isMobile) {
    return (
      <section id="projects" aria-labelledby="projects-heading" className="scroll-mt-20">
        <div ref={outerRef} style={{ height: `calc(100vh + ${scrollDistance}px)` }} className="relative">
          <div className="sticky top-0 h-dvh overflow-hidden flex flex-col">
            {/* pt-20 clears the sticky nav (h-14 + its trace line, ~78px) —
                desktop and About avoid this by vertically centering their
                pinned content instead, which isn't an option for a track
                meant to fill the remaining height below the heading. */}
            <div className="px-6 pt-20 mb-6">
              <Heading />
            </div>
            <div ref={trackViewportRef} className="flex-1 overflow-hidden px-6 pb-6">
              <motion.div ref={trackRef} style={{ y: translate }} className="flex flex-col gap-6">
                {PROJECTS.map((project) => (
                  <ProjectCard key={project.name} project={project} />
                ))}
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section id="projects" aria-labelledby="projects-heading" className="scroll-mt-20">
      <div ref={outerRef} style={{ height: `calc(100vh + ${scrollDistance}px)` }} className="relative">
        <div className="sticky top-0 h-dvh overflow-hidden flex flex-col justify-center">
          <div className="px-6 mb-10">
            <Heading />
          </div>
          <motion.div ref={trackRef} style={{ x: translate }} className="flex gap-6 px-6">
            {PROJECTS.map((project) => (
              <ProjectCard key={project.name} project={project} />
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  )
}

function Heading() {
  return (
    <>
      <p className="text-xs uppercase tracking-[0.12em] text-[var(--color-fg-muted)] mb-3">Selected projects</p>
      <h2 id="projects-heading" className="text-3xl sm:text-4xl font-semibold">
        Work
      </h2>
    </>
  )
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <div className="flex flex-col h-64 w-full sm:w-[340px] sm:shrink-0 p-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg)]">
      <h3 className="text-lg font-semibold mb-2">{project.name}</h3>
      <p className="text-sm text-[var(--color-fg-muted)] mb-4 flex-1">{project.description}</p>
      <ul aria-label="Tech stack" className="flex flex-wrap gap-1.5 mb-4">
        {project.stack.map((item) => (
          <li key={item} className="text-xs font-[family-name:var(--font-mono)] text-[var(--color-fg-muted)]">
            {item}
          </li>
        ))}
      </ul>
      <span className="text-xs uppercase tracking-wide text-[var(--color-accent-text)]">{project.badge}</span>
    </div>
  )
}
