import { motion } from 'framer-motion'
import { Section } from './Section'
import { fadeUp } from '../lib/motion'
import { PROJECTS, type Project } from '../content/data'

export function ProjectsSection() {
  return (
    <Section id="projects" title="Work" eyebrow="Selected projects">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {PROJECTS.map((project) => (
          <ProjectCard key={project.name} project={project} />
        ))}
      </div>
    </Section>
  )
}

// Plain div: no project has an href yet. When repo links land, restore the
// motion.a branch with whileHover/whileTap (SPRING_SNAPPY) and the
// focus-visible ring — a focus ring on a non-focusable div is a lie.
function ProjectCard({ project }: { project: Project }) {
  return (
    <motion.div
      variants={fadeUp}
      className="flex flex-col h-full p-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg)]"
    >
      <h3 className="text-lg font-semibold mb-2">{project.name}</h3>
      <p className="text-sm text-[var(--color-fg-muted)] mb-4 flex-1">{project.description}</p>
      <ul aria-label="Tech stack" className="flex flex-wrap gap-1.5 mb-4">
        {project.stack.map((item) => (
          <li key={item} className="text-xs text-[var(--color-fg-muted)]">
            {item}
          </li>
        ))}
      </ul>
      <span className="text-xs uppercase tracking-wide text-[var(--color-accent-text)]">
        {project.badge}
      </span>
    </motion.div>
  )
}
