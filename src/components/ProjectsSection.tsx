import { motion } from 'framer-motion'
import { Section } from './Section'
import { fadeUp, SPRING_SNAPPY } from '../lib/motion'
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

function ProjectCard({ project }: { project: Project }) {
  const Wrapper = project.href ? motion.a : motion.div

  return (
    <Wrapper
      {...(project.href ? { href: project.href, target: '_blank', rel: 'noreferrer' } : {})}
      variants={fadeUp}
      whileHover={project.href ? { scale: 1.02 } : undefined}
      whileTap={project.href ? { scale: 0.96 } : undefined}
      transition={SPRING_SNAPPY}
      className="flex flex-col h-full p-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg)] focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2"
    >
      <h3 className="text-lg font-semibold mb-2">{project.name}</h3>
      <p className="text-sm text-[var(--color-fg-muted)] mb-4 flex-1">{project.description}</p>
      <ul className="flex flex-wrap gap-1.5 mb-4">
        {project.stack.map((item) => (
          <li key={item} className="text-xs text-[var(--color-fg-muted)]">
            {item}
          </li>
        ))}
      </ul>
      <span className="text-xs uppercase tracking-wide text-[var(--color-accent-500)]">
        {project.badge}
      </span>
    </Wrapper>
  )
}
