# Portfolio — Tech Stack & Tooling

## Stack

- **Runtime & package manager:** Bun
- **Backend:** Hono + tRPC (planned — not yet scaffolded; the current implementation plan is frontend-only)
- **Frontend:** React + Vite + TypeScript
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`), design tokens defined in `~/.claude/skills/portfolio-design-system`
- **Animation:** Framer Motion — all animation (scroll reveals, hover states, page transitions, the dragon-cursor repel effect)
- **Component library:** 21st.dev — hero, features, and pricing sections pulled in and adapted to the project's design tokens
- **Text layout:** `@chenglou/pretext` — reflow-free multiline text measurement, used by the dragon-cursor effect
- **Containerization:** Docker (planned — containerize the app for deployment; not yet part of any implementation plan)
- **Testing:** Vitest

## Claude Skills in use

- **`portfolio-design-system`** (custom, project-specific) — typography scale, 8px spacing grid, OKLCH color tokens (primary/neutral/accent), component anatomy (button/card/form), Framer Motion conventions, anti-generic-AI-aesthetic checklist, 21st.dev integration workflow.
- **`21st:21st-cli-use` / `21st:21st-ai` / `21st:21st-registry` / `21st:21st-design-sync`** — search, install, generate, and publish 21st.dev components via the `21st` CLI.
- **`ponytail`** — lazy-engineering discipline: YAGNI-first, no speculative abstractions, shortest working diff.
- **`superpowers` process suite** — `brainstorming` → `writing-plans` → `subagent-driven-development` (fresh subagent per task + review loop) → `finishing-a-development-branch`, plus `using-git-worktrees` for isolation.

## Notable feature: "Dragon Cursor" text effect

A custom cursor (placeholder graphic for now — real art TBD, see the spec's Assets section) that replaces the system pointer inside the About section and causes nearby characters to radially repel away and spring back. Built on:

- `@chenglou/pretext` for line-break-aware text layout without DOM reflow
- A single offscreen-canvas `measureText` pass per line to derive per-character x-offsets (Pretext gives line breaks, not per-character coordinates)
- Framer Motion `useTransform`/`useSpring` for the repel physics
- An accessible real-text layer underneath a decorative `aria-hidden` layer, so screen readers and text selection always see normal text regardless of animation state

- Design spec: `docs/superpowers/specs/2026-08-03-dragon-cursor-text-effect-design.md`
- Implementation plan: `docs/superpowers/plans/2026-08-03-dragon-cursor-text-effect.md`

## Hero section

Personal-identity-led headline ("I build the intelligence behind machines
that think") backed by a TwinLab support line, two CTAs, and an animated
node-and-edge network graphic (non-interactive — the Dragon Cursor owns
this site's one signature pointer interaction). Text enters via a
phrase-timed stagger (`staggerPhrase` in `src/lib/motion.ts`), the graphic
draws in node-by-node after the text settles.

- Design spec: `docs/superpowers/specs/2026-08-03-hero-section-design.md`
- Implementation plan: `docs/superpowers/plans/2026-08-03-hero-section.md`
- Fix-round notes (real bugs found in final review, worth reading before
  extending this component): `docs/superpowers/task-logs/hero-task-4-fix-round.md`

## Personality direction — resolved 2026-08-05

Arham's post-Hero assessment ("lacks graphics, games touch (button
sound/feel like Minecraft), Music elements and cars elements like animated
scroll motion car which follows you throughout the site") was brainstormed
into three sequenced specs. Direction is settled; build order matters
because the two personality layers are global overlays that need content
to attach to.

1. **Content build-out** — **built and reviewed.** Nav, About rewrite
   (origin story), stats gauge cluster, TwinLab flagship, projects grid,
   experience timeline, skills, footer. Introduces
   `src/content/sections.ts`, the ordered section registry that the nav,
   the car, and the audio layer all read, plus `src/content/data.ts` for
   project/experience/stat copy and `src/components/Section.tsx`, the
   shared section shell.
   - Spec: `docs/superpowers/specs/2026-08-05-portfolio-content-buildout-design.md`
   - Plan: `docs/superpowers/plans/2026-08-05-portfolio-content-buildout.md`
   - Review notes (read before extending — covers a Framer Motion stagger
     claim that is false, and why project cards are deliberately
     non-interactive): `docs/superpowers/task-logs/content-buildout-review-notes.md`
2. **Edge-lane car + audio layer** — **built and reviewed.** Shipped
   together, because synthesising the audio in-browser removed the one
   blocker (recording guitar samples).
   - Car: side-profile SVG on a thin road pinned to the right page edge,
     position mapped to scroll progress, `sections.ts` entries as
     checkpoints that tint once passed, a lean into direction changes and a
     brake light. `aria-hidden` — the nav already announces position.
   - Audio: a filtered-noise press click delivered by ONE delegated
     `pointerdown` listener (so no component wires it up), plus one
     Karplus-Strong plucked-string note per section, synthesised at runtime
     with no asset files, playing Em add9 as you scroll. On by default;
     nothing can sound before a real gesture.
   - Spec: `docs/superpowers/specs/2026-08-05-scroll-car-and-sound-design.md`
   - Plan: `docs/superpowers/plans/2026-08-05-scroll-car-and-sound.md`
   - **Review notes — read before touching `ScrollCar.tsx` or
     `src/lib/audio.ts`:**
     `docs/superpowers/task-logs/car-and-sound-review-notes.md`. Records
     three runtime bugs no static review caught (Framer cannot interpolate
     mixed CSS units; `useVelocity` on scroll progress is fractions-of-page
     per second, not pixels; scheduling on a suspended `AudioContext` stacks
     every note at t=0 to fire at once), why StrictMode defeats
     "first run" boolean ref guards, and why `document.hidden` makes
     JS-driven browser measurement of this code untrustworthy.

Swapping the synthesised pluck for Arham's own guitar recordings remains a
later option — it is one function behind the existing `playNote` interface.

Settled alongside: still **no** dedicated hobbies section. Music and cars
are expressed through how the site behaves — now literally, not only
ambiently.

Content for all of this comes from Arham's Obsidian vault
(`C:\Users\GuyThatDoesEverythin\Documents\Obsidian Vault`, canonical note
`Profile/Who is Arham.md`) — read its §9 standing corrections before
writing any copy.

## Out of scope for the current implementation plan

- Backend scaffolding (Hono/tRPC) — separate future plan.
- Docker containerization — separate future plan.
- Final dragon artwork — placeholder shape until licensed/original art is sourced.
