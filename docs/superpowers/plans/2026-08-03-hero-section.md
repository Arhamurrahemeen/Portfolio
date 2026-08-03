# Hero Section Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the portfolio's Hero section — a personal-identity-led headline backed by a TwinLab support line, two CTAs, and an animated node-and-edge network graphic — and wire it above the existing About section.

**Architecture:** A shared `src/lib/motion.ts` materializes the motion tokens `personality.md`/`motion.md` document (previously only inlined per-component). `NetworkGraphic` is a self-contained SVG component with its own node/edge draw-in sequencing and an explicit reduced-motion branch. `HeroSection` composes the text content (staggered via `staggerPhrase`) and `NetworkGraphic` into the asymmetric responsive layout, then gets wired into `App.tsx` above `AboutSection`.

**Tech Stack:** React 19 + TypeScript + Tailwind CSS v4 + Framer Motion, Bun as package manager/runtime (already scaffolded).

## Global Constraints

- Headline copy: exactly "I build the intelligence behind machines that think."
- Support line copy: exactly "Right now, that's TwinLab — industrial digital twins for factories that can't afford downtime."
- Eyebrow copy: exactly "Founder, OmniteX"
- CTA labels: exactly "View TwinLab" and "See my work" — both anchor-link to `#about`
- Text entrance uses `staggerPhrase` (`staggerChildren: 0.12, delayChildren: 0.05`), not the plain `staggerContainer` (`0.08`) — this is a phrase-like sequence, not a list
- `SPRING_SNAPPY = { stiffness: 300, damping: 20 }` for the graphic's node pop-in and CTA tap feedback
- The network graphic is non-interactive (no pointer-repel or hover-reactive behavior) — the Dragon Cursor's repel effect is this site's one signature interactive moment and must not be duplicated here
- Reduced motion (`prefers-reduced-motion: reduce`) must get an **explicit** fallback branch in `NetworkGraphic` that renders fully-drawn/static instantly — do not rely on `MotionConfig reducedMotion="user"` alone to suppress the `pathLength` SVG-attribute animation, since that is not a transform and may not be covered automatically
- Layout: asymmetric two columns on `lg`+ (text ~60%, graphic ~40%), single column below `lg` with text first and the graphic below at reduced size — the graphic is never hidden entirely
- Hero container uses `min-h-screen`, not a fixed `h-screen` — must never clip if the headline wraps

---

### Task 1: Shared motion tokens

**Files:**
- Create: `src/lib/motion.ts`

**Interfaces:**
- Produces: `EASE`, `DURATION`, `DISTANCE`, `fadeUp`, `staggerPhrase`, `SPRING_SNAPPY` — consumed by Task 3's `HeroSection` and Task 2's `NetworkGraphic`.

- [ ] **Step 1: Write `src/lib/motion.ts`**

```ts
// src/lib/motion.ts
export const EASE = [0.16, 1, 0.3, 1] as const

export const DURATION = {
  fast: 0.15,
  base: 0.5,
  slow: 0.8,
}

export const DISTANCE = 24

export const fadeUp = {
  hidden: { opacity: 0, y: DISTANCE },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.base, ease: EASE },
  },
}

export const staggerPhrase = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12, delayChildren: 0.05 },
  },
}

export const SPRING_SNAPPY = { stiffness: 300, damping: 20 }
```

- [ ] **Step 2: Verify**

Run: `bun run typecheck`
Expected: no errors.

Run: `bun run build`
Expected: completes with no errors (the file isn't imported anywhere yet, so it won't appear in the bundle — that's expected).

- [ ] **Step 3: Commit**

```bash
git add src/lib/motion.ts
git commit -m "feat: add shared Framer Motion tokens (staggerPhrase, SPRING_SNAPPY)"
```

---

### Task 2: Network graphic

**Files:**
- Create: `src/components/hero/NetworkGraphic.tsx`

**Interfaces:**
- Consumes: `EASE`, `SPRING_SNAPPY` from Task 1's `src/lib/motion.ts`.
- Produces: `<NetworkGraphic startDelay={number} reduceMotion={boolean} />` — consumed by Task 3's `HeroSection`.

- [ ] **Step 1: Write `NetworkGraphic.tsx`**

```tsx
// src/components/hero/NetworkGraphic.tsx
import { motion } from 'framer-motion'
import { EASE, SPRING_SNAPPY } from '../../lib/motion'

interface GraphNode {
  x: number
  y: number
  accent?: boolean
}

interface GraphEdge {
  from: number
  to: number
}

const NODES: GraphNode[] = [
  { x: 60, y: 50 },
  { x: 140, y: 40 },
  { x: 90, y: 120 },
  { x: 70, y: 160 },
  { x: 160, y: 150 },
  { x: 180, y: 90, accent: true },
]

const EDGES: GraphEdge[] = [
  { from: 0, to: 1 },
  { from: 0, to: 2 },
  { from: 1, to: 5 },
  { from: 2, to: 5 },
  { from: 2, to: 3 },
  { from: 5, to: 4 },
  { from: 3, to: 4 },
]

interface NetworkGraphicProps {
  startDelay: number
  reduceMotion: boolean
}

export function NetworkGraphic({ startDelay, reduceMotion }: NetworkGraphicProps) {
  return (
    <svg viewBox="0 0 240 200" className="w-full h-auto" aria-hidden="true">
      {EDGES.map((edge, i) => {
        const from = NODES[edge.from]
        const to = NODES[edge.to]
        return (
          <motion.line
            key={`edge-${i}`}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            stroke="var(--color-border)"
            strokeWidth={1.5}
            initial={{ pathLength: reduceMotion ? 1 : 0 }}
            animate={{ pathLength: 1 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: 0.4, ease: EASE, delay: startDelay + i * 0.08 }
            }
          />
        )
      })}
      {NODES.map((node, i) => (
        <motion.circle
          key={`node-${i}`}
          cx={node.x}
          cy={node.y}
          r={node.accent ? 7 : 4}
          fill={node.accent ? 'var(--color-accent-500)' : 'var(--color-fg-muted)'}
          initial={reduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { ...SPRING_SNAPPY, delay: startDelay + 0.3 + i * 0.1 }
          }
          style={{ transformOrigin: `${node.x}px ${node.y}px` }}
        />
      ))}
    </svg>
  )
}
```

Note on sequencing: edges draw in stagger order (index × 0.08s), nodes pop in afterward in array order (index × 0.1s, offset +0.3s) — the accent node is last in the `NODES` array so it lights up last, as the spec's "payoff" requirement. This is a simplified fixed stagger, not a strict edge-dependency graph walk — deliberate, not a bug: a decorative entrance doesn't need per-edge dependency tracking.

The `style={{ transformOrigin: ... }}` on each node is required — without it, the browser scales the circle from the SVG's default transform origin (not the circle's own center), so the pop-in would visibly drift instead of growing in place.

- [ ] **Step 2: Verify**

Run: `bun run typecheck`
Expected: no errors.

Run: `bun run build`
Expected: completes with no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/hero/NetworkGraphic.tsx
git commit -m "feat: add node-and-edge network graphic for the Hero section"
```

---

### Task 3: Hero section

**Files:**
- Create: `src/components/hero/HeroSection.tsx`

**Interfaces:**
- Consumes: `fadeUp`, `staggerPhrase`, `SPRING_SNAPPY` (Task 1); `NetworkGraphic` (Task 2).
- Produces: `<HeroSection />` — consumed by Task 4's `App.tsx`.

- [ ] **Step 1: Write `HeroSection.tsx`**

```tsx
// src/components/hero/HeroSection.tsx
import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { fadeUp, staggerPhrase, SPRING_SNAPPY } from '../../lib/motion'
import { NetworkGraphic } from './NetworkGraphic'

const GRAPHIC_START_DELAY = 0.6 // seconds — lets the text phrase settle before the graphic draws in

export function HeroSection() {
  const reduceMotion = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )

  return (
    <section className="min-h-screen flex items-center">
      <div className="mx-auto max-w-5xl px-6 py-24 grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-12 items-center">
        <motion.div variants={staggerPhrase} initial="hidden" animate="visible">
          <motion.p
            variants={fadeUp}
            className="text-sm uppercase tracking-wide text-[var(--color-fg-muted)] mb-4"
          >
            Founder, OmniteX
          </motion.p>
          <motion.h1
            variants={fadeUp}
            className="text-4xl sm:text-5xl lg:text-6xl font-semibold leading-tight mb-6"
          >
            I build the intelligence behind machines that think.
          </motion.h1>
          <motion.p
            variants={fadeUp}
            className="text-lg text-[var(--color-fg-muted)] mb-8 max-w-xl"
          >
            Right now, that's TwinLab — industrial digital twins for factories that can't afford downtime.
          </motion.p>
          <motion.div variants={fadeUp} className="flex flex-wrap gap-4">
            <motion.a
              href="#about"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_SNAPPY}
              className="px-6 py-3 rounded-[var(--radius-md)] bg-[var(--color-primary-500)] text-white font-medium"
            >
              View TwinLab
            </motion.a>
            <motion.a
              href="#about"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_SNAPPY}
              className="px-6 py-3 rounded-[var(--radius-md)] border border-[var(--color-border)] font-medium"
            >
              See my work
            </motion.a>
          </motion.div>
        </motion.div>

        <div>
          <NetworkGraphic reduceMotion={reduceMotion} startDelay={GRAPHIC_START_DELAY} />
        </div>
      </div>
    </section>
  )
}
```

Layout note: on mobile (`grid-cols-1`), the text block's `<motion.div>` comes first in DOM order and the graphic's `<div>` second, so they naturally stack text-first/graphic-below with no extra ordering classes needed. On `lg`+, `grid-cols-[3fr_2fr]` places them side by side at the required ~60/40 split.

- [ ] **Step 2: Verify**

Run: `bun run typecheck`
Expected: no errors.

Run: `bun run build`
Expected: completes with no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/hero/HeroSection.tsx
git commit -m "feat: add HeroSection component"
```

---

### Task 4: Wire into the page

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/components/AboutSection.tsx`

**Interfaces:**
- Consumes: `HeroSection` (Task 3).
- Produces: the final page composition for this plan.

- [ ] **Step 1: Add the `about` anchor id**

In `src/components/AboutSection.tsx`, add `id="about"` to the existing `<section>` element (needed so the Hero's CTAs have something to scroll to):

```tsx
// src/components/AboutSection.tsx
import { DragonCursorText } from './dragon-cursor/DragonCursorText'

const ABOUT_TEXT =
  'I build interfaces that move the way good writing reads: with rhythm, restraint, and a reason for every beat. This section is where that shows up first.'

export function AboutSection() {
  return (
    <section id="about" className="mx-auto max-w-2xl px-6 py-24">
      <h2 className="text-3xl font-semibold mb-6">About</h2>
      <DragonCursorText text={ABOUT_TEXT} />
    </section>
  )
}
```

- [ ] **Step 2: Replace `src/App.tsx` with the real composition**

```tsx
// src/App.tsx
import { HeroSection } from './components/hero/HeroSection'
import { AboutSection } from './components/AboutSection'

export default function App() {
  return (
    <main className="min-h-screen bg-[var(--color-bg)] text-[var(--color-fg)]">
      <HeroSection />
      <AboutSection />
    </main>
  )
}
```

- [ ] **Step 3: Full verification pass**

Run: `bun run typecheck` — expect no errors.
Run: `bun run test` — expect the 4 `falloff` tests still passing (unaffected by this plan).
Run: `bun run build` — expect a clean production build.

Run: `bun run dev`, open the local URL, and confirm all of the following:

- **Desktop viewport (≥1024px wide):** two-column layout — headline block left, network graphic right. Text enters in a staggered phrase (eyebrow → headline → support line → CTAs), then the graphic's edges draw in and nodes pop in, with the accent-colored node lighting up last.
- **Narrow/mobile viewport (<1024px):** single column, text first, graphic below it at a smaller size (not hidden).
- **Both CTAs** ("View TwinLab" and "See my work") scroll smoothly to the About section when clicked.
- **`prefers-reduced-motion` enabled** (Windows: Settings → Accessibility → Visual effects → Animation effects off; reload the page): confirm the text appears without a staggered animation and the network graphic renders fully-drawn and static immediately, with no pathLength draw-in or node pop animation. This is the specific item the design spec flagged as needing real verification rather than an assumption — do not skip it.
- Reload without reduced motion and confirm the entrance sequence replays normally (nothing was accidentally left in its reduced-motion state).

- [ ] **Step 4: Commit**

```bash
git add src/App.tsx src/components/AboutSection.tsx
git commit -m "feat: wire Hero section into the page, add About anchor id"
```
