# Portfolio Content Build-Out Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn a two-screen site (Hero + placeholder About) into a complete scrollable portfolio with real content, built so the deferred scroll-car and audio layers can attach later without editing section internals.

**Architecture:** One ordered section registry (`src/content/sections.ts`) drives the nav today and the car/audio layers later. One shared `Section.tsx` shell owns the repeated anatomy (anchor id, heading, rhythm, scroll reveal) so seven sections don't retype it. Content lives as typed arrays in `src/content/data.ts`, separate from the components that render it.

**Tech Stack:** React 19, Vite 8, TypeScript, Tailwind CSS v4 (`@theme` tokens in `src/index.css`), Framer Motion 12, Vitest 4 (node environment — no jsdom), Bun.

## Global Constraints

These apply to every task. Copy rules come from the Obsidian vault's §9 standing corrections and are non-negotiable.

- **No new dependencies.** Everything ships with what's in `package.json` today.
- **Reuse, don't rebuild:** `fadeUp`, `staggerPhrase`, `SPRING_SNAPPY`, `EASE`, `DURATION`, `DISTANCE` from `src/lib/motion.ts`. Colors/radii come from the `@theme` block in `src/index.css` via `var(--color-*)` / `var(--radius-*)` — never hardcode a hex or an arbitrary Tailwind color like `bg-blue-500`.
- **Tests are pure-logic only.** `vite.config.ts` sets `test.environment: 'node'`. There is no jsdom, no Testing Library. Do not write component-render tests; follow the style of `src/components/dragon-cursor/falloff.test.ts`.
- **Motion:** any spring `transition` prop must include `type: 'spring'` explicitly, or Framer silently discards `stiffness`/`damping` and falls back to a 300ms tween. `SPRING_SNAPPY` already has it.
- **Reduced motion:** every animated section respects `useReducedMotion()` — reveals resolve instantly, no transform animation.
- **Accessibility:** every interactive element keeps a visible focus ring using the existing pattern `focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2`.
- **Copy rules (vault §9):** Title at OmniteX is **CEO**. Never name any OmniteX team member. **ZeroBalance** (never HisaabAI). **Firaaq** (never Firaaqa). **VisionSync** (never VisionBot). Never write the retired phrase "Building Product as Project". Interest areas are **Digital Twin, AI Hardware, Robotics** — never DevOps. The MST Private Limited role has **ended**. Exclude entirely: Phishing URL Detector, FIFA World Cup 2026 prediction pipeline.
- **Public contact:** use `arhamurrahemeen@gmail.com`. Do **not** publish the phone number or any fundraising figures.

## Deviations from the spec (decided, do not re-litigate)

- **About is one prose paragraph, not three.** `DragonCursorText` accepts a single `text: string` and renders one `<p>`; `usePointerRepulsion` binds `pointerenter`/`pointerleave` to that one container. Three stacked instances would make the dragon cursor flicker off in the gap between paragraphs. Changing that means reworking `characterLayout.ts` for multi-paragraph offsets — out of scope. Copy is compressed to one paragraph instead.
- **File count trimmed (ponytail):** `projects.ts`/`experience.ts`/`stats.ts` merge into one `src/content/data.ts`. `ProjectCard` is a local component inside `ProjectsSection.tsx`. The stat gauge is a local component inside `AboutSection.tsx`. Extract any of them on second use, not before.

## File Structure

| File | Responsibility |
|---|---|
| `src/content/sections.ts` | NEW — ordered `SECTIONS` registry. Nav reads it now; car + audio read it later. |
| `src/content/data.ts` | NEW — `PROJECTS`, `EXPERIENCE`, `STATS` typed arrays. Copy lives here, not in JSX. |
| `src/components/Section.tsx` | NEW — shared section shell: anchor id, eyebrow/heading, vertical rhythm, scroll reveal. |
| `src/components/Nav.tsx` | NEW — sticky nav, links from `SECTIONS`, active-section highlight. |
| `src/components/AboutSection.tsx` | REWRITE — origin story + stat gauge cluster. Keeps `DragonCursorText`. |
| `src/components/TwinLabSection.tsx` | NEW — flagship block. |
| `src/components/ProjectsSection.tsx` | NEW — grid + local `ProjectCard`. |
| `src/components/ExperienceSection.tsx` | NEW — timeline. |
| `src/components/SkillsSection.tsx` | NEW — three domains + supporting row. |
| `src/components/Footer.tsx` | NEW — contact links. |
| `src/lib/motion.ts` | MODIFY — add `staggerContainer` for grids. |
| `src/components/hero/HeroSection.tsx` | MODIFY — add `id="hero"`, fix two CTA hrefs. |
| `src/App.tsx` | MODIFY — compose all sections, reserve the car-lane gutter. |

---

### Task 1: Section registry and grid stagger

**Files:**
- Create: `src/content/sections.ts`
- Create: `src/content/sections.test.ts`
- Modify: `src/lib/motion.ts`

**Interfaces:**
- Consumes: nothing.
- Produces: `SECTIONS: readonly { id: string; label: string }[]` and `type SectionId` from `src/content/sections.ts`. `staggerContainer` from `src/lib/motion.ts`.

Why the registry is tested: three systems key off these ids (nav anchors, the car's scroll checkpoints, the audio layer's note index). A duplicate id silently breaks the car and the audio note mapping at the same time, with no error anywhere.

- [ ] **Step 1: Write the failing test**

Create `src/content/sections.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { SECTIONS } from './sections'

describe('SECTIONS', () => {
  it('has unique ids', () => {
    const ids = SECTIONS.map((section) => section.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('has no empty ids or labels', () => {
    for (const section of SECTIONS) {
      expect(section.id.trim()).not.toBe('')
      expect(section.label.trim()).not.toBe('')
    }
  })

  it('starts at hero', () => {
    expect(SECTIONS[0].id).toBe('hero')
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `bun run test`
Expected: FAIL — cannot resolve `./sections`.

- [ ] **Step 3: Create the registry**

Create `src/content/sections.ts`:

```ts
// Single source of truth for the page's section order.
// Read by: Nav (links + active highlight), and — once spec'd — the
// edge-lane car's scroll checkpoints and the audio layer's note index.
// Keep ids in sync with the `id` prop passed to <Section>.
export const SECTIONS = [
  { id: 'hero', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'twinlab', label: 'TwinLab' },
  { id: 'projects', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
] as const

export type SectionId = (typeof SECTIONS)[number]['id']
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `bun run test`
Expected: PASS — 3 passing in `sections.test.ts`, plus the existing `falloff` tests still green.

- [ ] **Step 5: Add the grid stagger**

Append to `src/lib/motion.ts`, below the existing `staggerPhrase`:

```ts
// Grids and lists read as "orderly" with an even, tighter stagger.
// staggerPhrase (0.12) is for phrase-like sequences — hero, section intros.
// See personality.md §1: the difference is deliberate, don't hand-tune per section.
export const GRID_STAGGER = 0.08

export const staggerContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: GRID_STAGGER },
  },
}
```

- [ ] **Step 6: Typecheck**

Run: `bun run typecheck`
Expected: no errors.

- [ ] **Step 7: Commit**

```bash
git add src/content/sections.ts src/content/sections.test.ts src/lib/motion.ts
git commit -m "feat: add section registry and grid stagger variant"
```

---

### Task 2: Shared section shell

**Files:**
- Create: `src/components/Section.tsx`

**Interfaces:**
- Consumes: `fadeUp`, `staggerContainer` from `src/lib/motion.ts`; `SectionId` from `src/content/sections.ts`.
- Produces: `Section` component with props `{ id: SectionId; title: string; eyebrow?: string; children: ReactNode; className?: string }`. Every later section task wraps its content in this.

This exists so the anchor id, heading anatomy, vertical rhythm, and reveal wiring are written once instead of seven times. It knows nothing about what any section contains.

- [ ] **Step 1: Create the component**

Create `src/components/Section.tsx`:

```tsx
import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { fadeUp, staggerContainer } from '../lib/motion'
import type { SectionId } from '../content/sections'

interface SectionProps {
  id: SectionId
  title: string
  eyebrow?: string
  children: ReactNode
  className?: string
}

export function Section({ id, title, eyebrow, children, className = '' }: SectionProps) {
  const reduceMotion = useReducedMotion() ?? false

  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={`scroll-mt-20 py-24 ${className}`}>
      <motion.div
        variants={staggerContainer}
        // Reduced motion: initial={false} + animate renders straight at the
        // visible state with no animation. Do NOT keep whileInView here —
        // it would hold children at `hidden` until the viewport trigger,
        // which is the flash-of-invisible-content this branch exists to avoid.
        initial={reduceMotion ? false : 'hidden'}
        {...(reduceMotion
          ? { animate: 'visible' as const }
          : { whileInView: 'visible' as const, viewport: { once: true, amount: 0.2 } })}
        className="mx-auto max-w-5xl px-6"
      >
        {eyebrow && (
          <motion.p
            variants={fadeUp}
            className="text-xs uppercase tracking-[0.12em] text-[var(--color-fg-muted)] mb-3"
          >
            {eyebrow}
          </motion.p>
        )}
        <motion.h2
          id={`${id}-heading`}
          variants={fadeUp}
          className="text-3xl sm:text-4xl font-semibold mb-10"
        >
          {title}
        </motion.h2>
        {children}
      </motion.div>
    </section>
  )
}
```

Notes for the implementer:
- `scroll-mt-20` keeps anchors from landing under the sticky nav.
- Children that should reveal in sequence use `variants={fadeUp}` on themselves; the container's stagger drives them.
- Variant propagation travels through React context, so a plain `<div>` or `<ul>` between this container and its `motion.*` children does not break the stagger. Later tasks rely on that — don't "fix" it by converting intermediate wrappers to motion components.

- [ ] **Step 2: Typecheck**

Run: `bun run typecheck`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/Section.tsx
git commit -m "feat: add shared Section shell"
```

---

### Task 3: About section rewrite with stat cluster

**Files:**
- Modify: `src/components/AboutSection.tsx` (full rewrite — current content is 13 lines of placeholder)
- Modify: `src/content/data.ts` (create in this task)

**Interfaces:**
- Consumes: `Section` from Task 2; `DragonCursorText` from `src/components/dragon-cursor/DragonCursorText` (unchanged, prop is `text: string`); `fadeUp`, `staggerContainer` from `src/lib/motion.ts`.
- Produces: `STATS` in `src/content/data.ts` (Tasks 4 and 6 append `PROJECTS` and `EXPERIENCE` to this same file).

- [ ] **Step 1: Create the content file with STATS**

Create `src/content/data.ts`:

```ts
export interface Stat {
  value: string
  label: string
}

export const STATS: Stat[] = [
  { value: '1st', label: 'IOBM Expo 2025' },
  { value: '108', label: 'Techverse participants' },
  { value: '25', label: 'Team led' },
  { value: '3', label: 'Paid engagements' },
]
```

- [ ] **Step 2: Rewrite the About section**

Replace the entire contents of `src/components/AboutSection.tsx`:

```tsx
import { motion } from 'framer-motion'
import { Section } from './Section'
import { DragonCursorText } from './dragon-cursor/DragonCursorText'
import { fadeUp } from '../lib/motion'
import { STATS, type Stat } from '../content/data'

// One paragraph, not three: DragonCursorText renders a single <p> and binds
// pointerenter/leave to one container — stacked instances make the cursor
// flicker off in the gaps between them.
const ABOUT_TEXT =
  "My uncle used to turn circuit boards into things that actually did something. I was a kid, and I never got over it. That's why I chose Computer Systems Engineering instead of a pure software track — I didn't want to only write code, I wanted to give machines the ability to think. These days that means digital twins, AI hardware and robotics: the work that lives in the gap between the software and the thing it's actually controlling."

export function AboutSection() {
  return (
    <Section id="about" title="About">
      <motion.div variants={fadeUp} className="max-w-2xl mb-16">
        <DragonCursorText text={ABOUT_TEXT} />
      </motion.div>

      <motion.dl variants={fadeUp} className="flex flex-wrap gap-x-12 gap-y-8">
        {STATS.map((stat) => (
          <StatGauge key={stat.label} stat={stat} />
        ))}
      </motion.dl>
    </Section>
  )
}

// The "dashboard" convention from personality.md §2 — tabular numerals so
// digits don't jitter, a baseline rule, and a small-caps gauge label.
function StatGauge({ stat }: { stat: Stat }) {
  return (
    <div className="flex flex-col items-start gap-1">
      <dd className="text-4xl font-semibold tabular-nums">{stat.value}</dd>
      <span className="h-px w-8 bg-[var(--color-border)]" />
      <dt className="text-xs uppercase tracking-wide text-[var(--color-fg-muted)]">
        {stat.label}
      </dt>
    </div>
  )
}
```

Note: `<dd>` before `<dt>` looks inverted but is visually correct here — the number reads first, the label sits under it as a gauge caption. Both are inside a `<dl>`, which is the right semantic container for value/label pairs.

- [ ] **Step 3: Typecheck**

Run: `bun run typecheck`
Expected: no errors.

- [ ] **Step 4: Verify in the browser**

Run: `bun run dev`, open the About section.
Expected: the dragon cursor still replaces the pointer over the paragraph and characters repel; four stat gauges sit below it with tabular numerals and baseline rules.

- [ ] **Step 5: Commit**

```bash
git add src/content/data.ts src/components/AboutSection.tsx
git commit -m "feat: rewrite About with origin story and stat gauges"
```

---

### Task 4: TwinLab flagship section

**Files:**
- Create: `src/components/TwinLabSection.tsx`

**Interfaces:**
- Consumes: `Section` from Task 2; `fadeUp` from `src/lib/motion.ts`.
- Produces: `TwinLabSection` component, no props.

Visually distinct from the projects grid — this is the flagship, per the confirmed project hierarchy. Full-width block, larger type, its own treatment.

- [ ] **Step 1: Create the component**

Create `src/components/TwinLabSection.tsx`:

```tsx
import { motion } from 'framer-motion'
import { Section } from './Section'
import { fadeUp } from '../lib/motion'

const STACK = ['ESP32', 'MQTT', 'InfluxDB', 'FastAPI']

export function TwinLabSection() {
  return (
    <Section id="twinlab" title="TwinLab" eyebrow="Flagship" className="bg-[var(--color-bg-subtle)]">
      {/* Not a <blockquote> — that element is for content quoted from another
          source, and this is the company's own tagline on its own site. */}
      <motion.p
        variants={fadeUp}
        className="text-2xl sm:text-3xl font-medium leading-snug max-w-3xl mb-8 border-l-2 border-[var(--color-accent-500)] pl-6"
      >
        We put a sensor on your highest-cost asset and WhatsApp you before it
        fails or gets stolen — starting with generators.
      </motion.p>

      <motion.p variants={fadeUp} className="text-lg text-[var(--color-fg-muted)] max-w-2xl mb-8">
        Industrial IoT digital twins and predictive maintenance for operations
        that can't afford downtime. Two variants run on the same engine:
        TwinLab Pro for SME factories and asset-heavy operations, and TwinLab
        Edu for engineering universities.
      </motion.p>

      <motion.ul aria-label="Technology stack" variants={fadeUp} className="flex flex-wrap gap-2 mb-8">
        {STACK.map((item) => (
          <li
            key={item}
            className="px-3 py-1 text-sm rounded-[var(--radius-sm)] border border-[var(--color-border)] text-[var(--color-fg-muted)]"
          >
            {item}
          </li>
        ))}
      </motion.ul>

      <motion.p variants={fadeUp} className="text-sm text-[var(--color-fg-muted)]">
        Pilot sequence in progress.
      </motion.p>
    </Section>
  )
}
```

Copy rules enforced here: no team names, no funding figures, status framed forward-looking.

- [ ] **Step 2: Typecheck**

Run: `bun run typecheck`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/TwinLabSection.tsx
git commit -m "feat: add TwinLab flagship section"
```

---

### Task 5: Projects grid

**Files:**
- Create: `src/components/ProjectsSection.tsx`
- Modify: `src/content/data.ts` (append `PROJECTS`)

**Interfaces:**
- Consumes: `Section` from Task 2; `fadeUp`, `SPRING_SNAPPY` from `src/lib/motion.ts`; `STATS`/`Stat` already in `data.ts` from Task 3 — do not remove them.
- Produces: `PROJECTS: Project[]` and `interface Project` in `src/content/data.ts`; `ProjectsSection` component.

`ProjectCard` stays a local component in this file. One consumer, one place — extract it if a second section ever needs it.

- [ ] **Step 1: Append the project data**

Append to `src/content/data.ts` (keep the existing `Stat`/`STATS` exports above):

```ts
export interface Project {
  name: string
  description: string
  stack: string[]
  badge: string
  href?: string
}

export const PROJECTS: Project[] = [
  {
    name: 'ZeroBalance',
    description:
      'An end-of-day cash reconciliation co-pilot for bank tellers. A deterministic engine ranks suspect transactions; the LLM only narrates the result, never decides it.',
    stack: ['FastAPI', 'PostgreSQL', 'Qdrant', 'React'],
    badge: 'UBL National Innovation Hackathon',
  },
  {
    name: 'VisionSync',
    description:
      'A Raspberry Pi smart display running as a Linux kiosk, with a Node backend scheduling what it shows.',
    stack: ['Raspberry Pi', 'Node.js', 'MongoDB', 'Cloudinary'],
    badge: '1st place — IOBM Expo 2025',
  },
  {
    name: 'IoT Quadcopter',
    description:
      'An STM32 flight controller built from the firmware up: IMU fusion, ESC and receiver integration, PID tuning until it held a hover.',
    stack: ['STM32', 'Embedded C', 'Cleanflight', 'PID'],
    badge: 'Built and flown',
  },
  {
    name: 'VitalSense',
    description:
      'Contactless heart rate, HRV and stress readings from a plain webcam, using remote photoplethysmography.',
    stack: ['Python', 'MediaPipe', 'FFT', 'Gemini API'],
    badge: 'Publication track',
  },
  {
    name: 'MiniHPC',
    description:
      'A distributed compute cluster across laptops on a LAN — parallel workloads without a datacenter.',
    stack: ['OpenMPI', 'WSL2', 'C'],
    badge: 'University supervised',
  },
  {
    name: 'HSK Bone Care HMS',
    description:
      'A hospital management system covering patient records, admissions and role-based staff access.',
    stack: ['Node.js', 'Express', 'MongoDB'],
    badge: 'Paid contract',
  },
  {
    name: 'Snake in a Box',
    description:
      'Six Docker containers — a FastAPI game server, four bot clients and an nginx spectator view — playing over WebSockets on a LAN.',
    stack: ['Docker Compose', 'FastAPI', 'WebSockets', 'nginx'],
    badge: 'Container deep-dive',
  },
]
```

`href` is optional and left unset for now — add GitHub URLs when the repos are confirmed public. The card renders as a non-link when `href` is absent.

- [ ] **Step 2: Create the section**

Create `src/components/ProjectsSection.tsx`:

```tsx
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
```

The `whileHover`/`whileTap` scale is the tactile-snap convention from `personality.md` §3 — applied only when the card is actually a link, because a press animation on a non-interactive card is a lie.

- [ ] **Step 3: Typecheck**

Run: `bun run typecheck`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/content/data.ts src/components/ProjectsSection.tsx
git commit -m "feat: add projects grid"
```

---

### Task 6: Experience timeline

**Files:**
- Create: `src/components/ExperienceSection.tsx`
- Modify: `src/content/data.ts` (append `EXPERIENCE`)

**Interfaces:**
- Consumes: `Section` from Task 2; `fadeUp` from `src/lib/motion.ts`. `STATS` and `PROJECTS` already live in `data.ts` — do not remove them.
- Produces: `EXPERIENCE: Role[]` and `interface Role` in `src/content/data.ts`; `ExperienceSection` component.

- [ ] **Step 1: Append the experience data**

Append to `src/content/data.ts`:

```ts
export interface Role {
  title: string
  org: string
  period: string
  description: string
}

export const EXPERIENCE: Role[] = [
  {
    title: 'Founder & CEO',
    org: 'OmniteX',
    period: '2026 — present',
    description: 'Building TwinLab, an industrial IoT digital twin and predictive maintenance platform.',
  },
  {
    title: 'Vice President',
    org: 'Society for Computing Engineers, DUET Karachi',
    period: 'Nov 2025 — present',
    description: 'Lead a 25-person executive team across technical, media and events. Ran Techverse 2025 for 108 participants.',
  },
  {
    title: 'IT & Networking Intern',
    org: 'Pakistan Aeronautical Complex, Kamra',
    period: 'Aug — Oct 2025',
    description: 'Server setup, Active Directory and network security policy at the JF-17 manufacturing facility. Delivered a full network topology design.',
  },
  {
    title: 'Full Stack Developer (contract)',
    org: 'HSK Bone Care',
    period: 'Apr — Jul 2025',
    description: 'Built and delivered their hospital management system end to end.',
  },
  {
    title: 'Lead Developer, Full Stack',
    org: 'MST Private Limited',
    period: '2025 — 2026',
    description: 'MERN and Gemini API work for banking and enterprise clients. Role ended as the company wound down.',
  },
]
```

Ordered most recent first. The MST entry states the role has ended, per the vault's standing corrections.

- [ ] **Step 2: Create the section**

Create `src/components/ExperienceSection.tsx`:

```tsx
import { motion } from 'framer-motion'
import { Section } from './Section'
import { fadeUp } from '../lib/motion'
import { EXPERIENCE } from '../content/data'

export function ExperienceSection() {
  return (
    <Section id="experience" title="Experience">
      <ol className="max-w-3xl">
        {EXPERIENCE.map((role) => (
          <motion.li
            key={`${role.org}-${role.title}`}
            variants={fadeUp}
            className="grid grid-cols-1 sm:grid-cols-[10rem_1fr] gap-2 sm:gap-8 py-6 border-t border-[var(--color-border)]"
          >
            <span className="text-sm tabular-nums text-[var(--color-fg-muted)] pt-0.5">
              {role.period}
            </span>
            <div>
              <h3 className="font-semibold">{role.title}</h3>
              <p className="text-sm text-[var(--color-fg-muted)] mb-2">{role.org}</p>
              <p className="text-sm">{role.description}</p>
            </div>
          </motion.li>
        ))}
      </ol>
    </Section>
  )
}
```

`tabular-nums` on the period column keeps the dates aligned — the dashboard convention applied where it actually helps.

- [ ] **Step 3: Typecheck**

Run: `bun run typecheck`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/content/data.ts src/components/ExperienceSection.tsx
git commit -m "feat: add experience timeline"
```

---

### Task 7: Skills section

**Files:**
- Create: `src/components/SkillsSection.tsx`

**Interfaces:**
- Consumes: `Section` from Task 2; `fadeUp` from `src/lib/motion.ts`.
- Produces: `SkillsSection` component, no props.

Three overlapping domains with the throughline named at their intersection. Explicitly **not** a grid of framework logos or proficiency bars — `anti-ai-aesthetic.md` calls that the single most generic portfolio pattern. Skill data is small and local to this one component, so it stays inline rather than going into `data.ts`.

- [ ] **Step 1: Create the component**

Create `src/components/SkillsSection.tsx`:

```tsx
import { motion } from 'framer-motion'
import { Section } from './Section'
import { fadeUp } from '../lib/motion'

const DOMAINS = [
  {
    name: 'Full-stack',
    items: ['React', 'Node.js', 'FastAPI', 'MongoDB', 'PostgreSQL'],
  },
  {
    name: 'Embedded & IoT',
    items: ['ESP32', 'STM32', 'Raspberry Pi', 'MQTT', 'Sensor interfacing'],
  },
  {
    name: 'AI & ML',
    items: ['Gemini', 'OpenAI Agent SDK', 'Claude SDK', 'MCP', 'Signal processing'],
  },
]

const SUPPORTING = ['CUDA & OpenMPI', 'Active Directory & Cisco', 'Docker', 'InfluxDB', 'Git']

export function SkillsSection() {
  return (
    <Section id="skills" title="Skills">
      <motion.p variants={fadeUp} className="text-lg max-w-2xl mb-12">
        Three domains that only matter to me where they overlap — that overlap
        is giving hardware the ability to think.
      </motion.p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-12">
        {DOMAINS.map((domain) => (
          <motion.div key={domain.name} variants={fadeUp}>
            <h3
              id={`skills-${domain.name.replace(/\W+/g, '-').toLowerCase()}`}
              className="text-sm uppercase tracking-wide text-[var(--color-accent-500)] mb-3"
            >
              {domain.name}
            </h3>
            {/* A bare <ul> announces as "list, 5 items" with no context —
                point it at the heading that already names the domain. */}
            <ul
              aria-labelledby={`skills-${domain.name.replace(/\W+/g, '-').toLowerCase()}`}
              className="space-y-1"
            >
              {domain.items.map((item) => (
                <li key={item} className="text-sm text-[var(--color-fg-muted)]">
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>

      <motion.div variants={fadeUp} className="pt-6 border-t border-[var(--color-border)]">
        <p className="text-xs uppercase tracking-wide text-[var(--color-fg-muted)] mb-2">
          Also
        </p>
        <p className="text-sm text-[var(--color-fg-muted)]">{SUPPORTING.join(' · ')}</p>
      </motion.div>
    </Section>
  )
}
```

- [ ] **Step 2: Typecheck**

Run: `bun run typecheck`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/SkillsSection.tsx
git commit -m "feat: add skills section"
```

---

### Task 8: Sticky nav with active-section highlight

**Files:**
- Create: `src/components/Nav.tsx`

**Interfaces:**
- Consumes: `SECTIONS`, `SectionId` from `src/content/sections.ts`.
- Produces: `Nav` component, no props. Task 9 mounts it in `App.tsx`.

The active-section highlight uses `IntersectionObserver` against the `id` anchors that `Section` (Task 2) and the Hero (Task 9) render. There is no jsdom in this project, so this is verified in the browser, not by a test.

- [ ] **Step 1: Create the component**

Create `src/components/Nav.tsx`:

```tsx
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
```

Notes for the implementer:
- No mobile disclosure menu. Seven short labels fit in a horizontally scrollable row, which is native behavior and zero state. Add a menu only if the labels grow.
- Nav links get colour change only, never a scale — `personality.md` §3 reserves tactile snap for things that feel like buttons, not reading-mode text.
- `rootMargin: '-20% 0px -70% 0px'` narrows the trigger band to roughly the upper third of the viewport, so the highlight changes when a section reaches reading position rather than when it first peeks in.

- [ ] **Step 2: Typecheck**

Run: `bun run typecheck`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/Nav.tsx
git commit -m "feat: add sticky nav with active-section highlight"
```

---

### Task 9: Footer, Hero fixes, and page composition

**Files:**
- Create: `src/components/Footer.tsx`
- Modify: `src/components/hero/HeroSection.tsx` (add `id`, fix two hrefs)
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: every section component from Tasks 2–8.
- Produces: the assembled page.

This is the task where the site becomes navigable end to end.

- [ ] **Step 1: Create the footer**

Create `src/components/Footer.tsx`:

```tsx
const LINKS = [
  { label: 'Email', href: 'mailto:arhamurrahemeen@gmail.com' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/muhammad-arham-rajput' },
  { label: 'GitHub', href: 'https://github.com/Arhamurrahemeen' },
]

export function Footer() {
  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-20 border-t border-[var(--color-border)] py-24"
    >
      <div className="mx-auto max-w-5xl px-6">
        <h2 id="contact-heading" className="text-3xl sm:text-4xl font-semibold mb-6">
          Get in touch
        </h2>
        <p className="text-lg text-[var(--color-fg-muted)] max-w-xl mb-8">
          Building something that needs to think for itself? I'd like to hear
          about it.
        </p>
        <ul className="flex flex-wrap gap-6">
          {LINKS.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                className="text-sm underline underline-offset-4 decoration-[var(--color-border)] hover:decoration-[var(--color-fg)] rounded-[var(--radius-sm)] focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
```

The footer carries `id="contact"` itself rather than using `Section`, because its heading and layout differ and it is the page's closing element, not a content section.

- [ ] **Step 2: Fix the Hero**

In `src/components/hero/HeroSection.tsx`:

Change line 15 from:
```tsx
    <section className="min-h-screen flex items-center">
```
to:
```tsx
    <section id="hero" className="min-h-screen flex items-center">
```

Change the first CTA's `href` (line 39) from `"#about"` to `"#twinlab"`.

Change the second CTA's `href` (line 48) from `"#about"` to `"#projects"`.

Both CTAs currently point at `#about`, which was correct when About was the only other section. The labels already read "View TwinLab" and "See my work", so the destinations now match the labels.

- [ ] **Step 3: Compose the page**

Replace the entire contents of `src/App.tsx`:

```tsx
import { Nav } from './components/Nav'
import { HeroSection } from './components/hero/HeroSection'
import { AboutSection } from './components/AboutSection'
import { TwinLabSection } from './components/TwinLabSection'
import { ProjectsSection } from './components/ProjectsSection'
import { ExperienceSection } from './components/ExperienceSection'
import { SkillsSection } from './components/SkillsSection'
import { Footer } from './components/Footer'

export default function App() {
  return (
    // lg:pr-14 reserves the right-edge lane for the scroll-following car
    // (separate spec) so it will never overlap content when it lands.
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-fg)] lg:pr-14">
      <Nav />
      <main>
        <HeroSection />
        <AboutSection />
        <TwinLabSection />
        <ProjectsSection />
        <ExperienceSection />
        <SkillsSection />
      </main>
      <Footer />
    </div>
  )
}
```

The `<main>` landmark now wraps only the content sections — nav and footer sit outside it, which is what screen reader landmark navigation expects.

- [ ] **Step 4: Typecheck and test**

Run: `bun run typecheck && bun run test`
Expected: no type errors; all tests pass.

- [ ] **Step 5: Full manual verification**

Run: `bun run dev` and check every item:

1. Scroll top to bottom — each section reveals once and does not re-animate on scroll up.
2. The nav's active link tracks the section you're reading.
3. Click every nav link — each lands on its section with the heading clear of the sticky nav.
4. Hero's "View TwinLab" reaches the TwinLab section; "See my work" reaches the projects grid.
5. The dragon cursor still works over the About paragraph, and the text underneath is still selectable when the cursor is elsewhere.
6. Tab through the page: nav links → hero CTAs → project cards → footer links, each with a visible focus ring.
7. Enable OS reduced-motion, reload: content is visible immediately, nothing animates, the dragon cursor is inert.
8. Switch the OS to dark mode: no unreadable text in any new section.
9. Narrow to a phone width: the nav row scrolls horizontally, the projects grid collapses to one column, the experience timeline stacks.

- [ ] **Step 6: Commit**

```bash
git add src/components/Footer.tsx src/components/hero/HeroSection.tsx src/App.tsx
git commit -m "feat: add footer, fix hero CTA targets, compose full page"
```

---

## Self-review notes

**Spec coverage:** Nav → Task 8. Hero CTA fix → Task 9. About rewrite → Task 3. Stats → Task 3. TwinLab → Task 4. Projects → Task 5. Experience → Task 6. Skills → Task 7. Footer → Task 9. `sections.ts` registry → Task 1. Car-lane gutter → Task 9. `staggerContainer` → Task 1. Registry test → Task 1.

**Deliberate spec deviations,** both recorded in the "Deviations" section above: About is one paragraph rather than three (`DragonCursorText` limitation), and the file count is trimmed from 10 new components to 6.

**Not built here (separate specs):** the edge-lane car and the audio layer. Task 9 reserves their gutter; Task 1 gives them their registry.
