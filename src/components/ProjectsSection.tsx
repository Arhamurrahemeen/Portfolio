import { useLayoutEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { PROJECTS, type Project } from '../content/data'
import { fadeUp, useIsMobile, useLiveReducedMotion } from '../lib/motion'

export function ProjectsSection() {
  const outerRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useLiveReducedMotion()
  const isMobile = useIsMobile()
  const [scrollDistance, setScrollDistance] = useState(0)

  useLayoutEffect(() => {
    if (reduceMotion || isMobile) return
    const track = trackRef.current
    if (!track) return
    const measure = () => setScrollDistance(Math.max(0, track.scrollWidth - window.innerWidth))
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
  const x = useTransform(scrollYProgress, [0, 1], [0, -scrollDistance])

  if (reduceMotion || isMobile) {
    return (
      <section id="projects" aria-labelledby="projects-heading" className="scroll-mt-20 py-24">
        <div className="mx-auto max-w-5xl px-6">
          <Heading />
          <div className="flex flex-wrap gap-6 mt-10">
            {/* The card list can be taller than the viewport, so each card
                gets its own scroll trigger rather than a shared parent one —
                a single whileInView on the whole list would need ~20% of its
                total height on screen before firing, which on a tall stack
                means several cards scroll past unrevealed first. */}
            {PROJECTS.map((project) => (
              <motion.div
                key={project.name}
                variants={fadeUp}
                initial={reduceMotion ? false : 'hidden'}
                {...(reduceMotion
                  ? { animate: 'visible' as const }
                  : { whileInView: 'visible' as const, viewport: { once: true, amount: 0.3 } })}
              >
                <ProjectCard project={project} />
              </motion.div>
            ))}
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
          <motion.div ref={trackRef} style={{ x }} className="flex gap-6 px-6">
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
