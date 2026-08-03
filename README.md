# Portfolio

A scroll-animation portfolio site, built with React, Tailwind CSS v4, and
Framer Motion.

## Stack

- **Runtime & package manager:** [Bun](https://bun.sh)
- **Frontend:** React 19 + Vite + TypeScript
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`, zero-config) — design
  tokens (typography, spacing, color) defined in `src/index.css`'s `@theme`
  block
- **Animation:** Framer Motion — scroll reveals, hover states, and the
  dragon-cursor repel effect
- **Text layout:** [`@chenglou/pretext`](https://github.com/chenglou/pretext)
  — reflow-free line-break-aware text measurement
- **Testing:** Vitest
- **Backend / containerization:** planned, not yet built (see
  [Out of scope](#out-of-scope) below)

## Getting started

```bash
bun install
bun run dev        # start the dev server (http://localhost:5173)
```

Other scripts:

```bash
bun run build       # production build → dist/
bun run preview      # preview the production build locally
bun run typecheck     # TypeScript check, no emit
bun run test           # run the Vitest suite
```

## Project structure

```
src/
  main.tsx                       # React root, MotionConfig (reducedMotion="user")
  App.tsx                        # page composition
  index.css                      # Tailwind import + design tokens (@theme)
  components/
    AboutSection.tsx              # About section, hosts the dragon cursor effect
    dragon-cursor/
      DragonCursorText.tsx         # crossfading real-text/decorative-layer wrapper
      DragonCursor.tsx              # cursor-replacement graphic, tracks the pointer
      DragonSvgPlaceholder.tsx       # placeholder cursor shape (real art TBD)
      characterLayout.ts              # per-character positions via Pretext
      usePointerRepulsion.ts            # pointer tracking (Framer Motion values)
      falloff.ts                         # distance → repel-strength curve
      falloff.test.ts                     # unit tests for falloff
```

## Notable feature: "Dragon Cursor" text effect

Inside the About section only (not a global cursor), the system pointer is
replaced by a cursor-shaped graphic, and nearby characters radially repel
away from it and spring back as it moves away. It's built to stay
accessible: a real, always-present text layer handles screen readers and
text selection, while a separate `aria-hidden`, `pointer-events: none`
decorative layer handles the animation, crossfading between the two on
hover. The effect is fully disabled — not just dampened — for
`prefers-reduced-motion` users and on touch/coarse-pointer devices.

The cursor graphic is a placeholder shape for now; the reference artwork
that inspired it belongs to its original creator and is never copied into
this project (see the design spec's Assets section).

Further detail:

- Design spec: `docs/superpowers/specs/2026-08-03-dragon-cursor-text-effect-design.md`
- Implementation plan: `docs/superpowers/plans/2026-08-03-dragon-cursor-text-effect.md`
- Per-task build notes: `docs/superpowers/task-logs/`

## Out of scope

Not part of the current implementation:

- Backend (Hono + tRPC) — separate future plan.
- Docker containerization — separate future plan.
- Final dragon artwork — placeholder shape until licensed/original art is
  commissioned.
