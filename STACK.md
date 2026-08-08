# Portfolio — Tech Stack & Tooling

## Stack

- **Runtime & package manager:** Bun
- **Backend:** Hono + tRPC (planned — not yet scaffolded; the current implementation plan is frontend-only)
- **Frontend:** React + Vite + TypeScript
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`), design tokens defined in `~/.claude/skills/portfolio-design-system`
- **Animation:** Framer Motion — scroll reveals, hover states, page transitions, the custom cursor
- **Component library:** 21st.dev — hero, features, and pricing sections pulled in and adapted to the project's design tokens
- **Audio:** runtime-synthesised (no asset files) — a filtered-noise click on `pointerdown` plus one Karplus-Strong plucked-string note per section as you scroll, playing Em add9. See `src/lib/audio.ts`.
- **Prerendering:** `scripts/prerender.mjs` — `bun run build` renders the app in headless Chrome (`puppeteer`) and bakes the DOM into `dist/index.html`, so crawlers that don't execute JS see real content.
- **Containerization:** Docker (planned — containerize the app for deployment; not yet part of any implementation plan)
- **Testing:** Vitest

## Claude Skills in use

- **`portfolio-design-system`** (custom, project-specific) — typography scale, 8px spacing grid, OKLCH color tokens (primary/neutral/accent), component anatomy (button/card/form), Framer Motion conventions, anti-generic-AI-aesthetic checklist, 21st.dev integration workflow.
- **`21st:21st-cli-use` / `21st:21st-ai` / `21st:21st-registry` / `21st:21st-design-sync`** — search, install, generate, and publish 21st.dev components via the `21st` CLI.
- **`ponytail`** — lazy-engineering discipline: YAGNI-first, no speculative abstractions, shortest working diff.
- **`superpowers` process suite** — `brainstorming` → `writing-plans` → `subagent-driven-development` (fresh subagent per task + review loop) → `finishing-a-development-branch`, plus `using-git-worktrees` for isolation.

## Hero section

Personal-identity-led headline ("I build the intelligence behind machines
that think") backed by a TwinLab support line, two CTAs, and an animated
node-and-edge network graphic. Text enters via a phrase-timed stagger
(`staggerPhrase` in `src/lib/motion.ts`), the graphic draws in node-by-node
after the text settles.

- Design spec: `docs/superpowers/specs/2026-08-03-hero-section-design.md`
- Implementation plan: `docs/superpowers/plans/2026-08-03-hero-section.md`
- Fix-round notes (real bugs found in final review, worth reading before
  extending this component): `docs/superpowers/task-logs/hero-task-4-fix-round.md`

## Content sections

Nav, About (origin story + stats gauge cluster), TwinLab flagship, projects
grid, experience timeline, skills, field notes, and an "off the clock"
hobbies section (lead guitarist, gaming). Ordered via
`src/content/sections.ts` (the registry the nav reads for active-link
tracking) and `src/content/data.ts` for project/experience/stat copy;
`src/components/Section.tsx` is the shared section shell.

- Spec: `docs/superpowers/specs/2026-08-05-portfolio-content-buildout-design.md`
- Plan: `docs/superpowers/plans/2026-08-05-portfolio-content-buildout.md`
- Review notes (read before extending — covers a Framer Motion stagger
  claim that is false, and why project cards are deliberately
  non-interactive): `docs/superpowers/task-logs/content-buildout-review-notes.md`

## History: dragon cursor & scroll car (removed)

Two earlier signature interactions were built, iterated, and ultimately
retired — noted here so old spec/plan docs under `docs/superpowers/` still
make sense if read later:

- **Dragon cursor text effect** — a cursor-shaped graphic that replaced the
  pointer inside the About section, with nearby characters radially
  repelling and springing back (`docs/superpowers/specs/2026-08-03-dragon-cursor-text-effect-design.md`).
  Survived as a plain hover-repel effect (`RepelText`, no cursor
  replacement) after the dragon artwork itself was dropped, then removed
  entirely — About now renders as plain text.
- **Edge-lane scroll car** — a side-profile SVG car pinned to the page
  edge, position mapped to scroll progress
  (`docs/superpowers/specs/2026-08-05-scroll-car-and-sound-design.md`).
  Replaced by a static Mazda RX-7 photo card in the hobbies section
  (`git log`: "replace the scroll car with an RX-7 on a real road"), which
  has since also been removed. The audio layer from the same spec (click +
  per-section note) is unrelated and still shipped — see Stack above.

Content for all sections comes from Arham's Obsidian vault
(`C:\Users\GuyThatDoesEverythin\Documents\Obsidian Vault`, canonical note
`Profile/Who is Arham.md`) — read its §9 standing corrections before
writing any copy.

## Out of scope for the current implementation plan

- Backend scaffolding (Hono/tRPC) — separate future plan.
- Docker containerization — separate future plan.
