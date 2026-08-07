import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { PROJECTS, type Project } from '../content/data'

export function ProjectsSection() {
  const outerRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  // framer-motion's useReducedMotion() only reads the media query once at
  // mount and never subscribes to changes, so a mid-session OS/DevTools
  // toggle wouldn't be caught. Track it ourselves via a matchMedia `change`
  // listener instead — this branch swaps the whole DOM structure (pinned
  // rail vs. wrapping grid), so it must react live.
  const [reduceMotion, setReduceMotion] = useState(false)
  const [scrollDistance, setScrollDistance] = useState(0)

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduceMotion(motionQuery.matches)
    const handleChange = () => setReduceMotion(motionQuery.matches)
    motionQuery.addEventListener('change', handleChange)
    return () => motionQuery.removeEventListener('change', handleChange)
  }, [])

  useLayoutEffect(() => {
    if (reduceMotion) return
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
  }, [reduceMotion])

  const { scrollYProgress } = useScroll({ target: outerRef, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, [0, 1], [0, -scrollDistance])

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

  return (
    <section id="projects" aria-labelledby="projects-heading" className="scroll-mt-20">
      <div ref={outerRef} style={{ height: `calc(100vh + ${scrollDistance}px)` }} className="relative">
        <div className="sticky top-0 h-screen overflow-hidden flex flex-col justify-center">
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
    <div className="flex flex-col h-64 w-[340px] shrink-0 p-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg)]">
      <h3 className="text-lg font-semibold mb-2">{project.name}</h3>
      <p className="text-sm text-[var(--color-fg-muted)] mb-4 flex-1">{project.description}</p>
      <ul aria-label="Tech stack" className="flex flex-wrap gap-1.5 mb-4">
        {project.stack.map((item) => (
          <li key={item} className="text-xs text-[var(--color-fg-muted)]">
            {item}
          </li>
        ))}
      </ul>
      <span className="text-xs uppercase tracking-wide text-[var(--color-accent-text)]">{project.badge}</span>
    </div>
  )
}
