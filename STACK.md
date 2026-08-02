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

## Out of scope for the current implementation plan

- Backend scaffolding (Hono/tRPC) — separate future plan.
- Docker containerization — separate future plan.
- Final dragon artwork — placeholder shape until licensed/original art is sourced.
