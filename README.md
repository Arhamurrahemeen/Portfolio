# Portfolio

A scroll-animation portfolio site, built with React, Tailwind CSS v4, and
Framer Motion.

## Stack

- **Runtime & package manager:** [Bun](https://bun.sh)
- **Frontend:** React 19 + Vite + TypeScript
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`, zero-config) — design
  tokens (typography, spacing, color) defined in `src/index.css`'s `@theme`
  block
- **Animation:** Framer Motion — scroll reveals, hover states, the custom
  cursor, and the site-wide scroll-synced audio layer
- **Images:** `vite-imagetools` — responsive `<picture>` sources generated
  at import time (see the Field Notes filmstrip)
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
bun run build       # production build → dist/, then prerendered (see below)
bun run preview      # preview the production build locally
bun run typecheck     # TypeScript check, no emit
bun run test           # run the Vitest suite
```

`bun run build` also renders the app in headless Chrome and bakes the DOM
into `dist/index.html`, so crawlers that don't execute JS (search engines,
AI scrapers) see real content instead of an empty `#root`. This needs
Chrome for Testing, installed via `puppeteer`'s postinstall — set as a
`trustedDependency` since Bun skips postinstall scripts by default.

## Project structure

```
src/
  main.tsx                       # React root, MotionConfig (reducedMotion="user")
  App.tsx                        # page composition
  index.css                      # Tailwind import + design tokens (@theme)
  content/
    sections.ts                   # ordered section registry (nav + audio read this)
    data.ts                        # project/experience/stat copy
  components/
    Section.tsx                     # shared section shell (heading, scroll reveal)
    Nav.tsx, hero/HeroSection, AboutSection, TwinLabSection, ProjectsSection,
    ExperienceSection, SkillsSection, OffTheClockSection, FieldNotesSection,
    Footer                        # page sections, composed in App.tsx
    CustomCursor.tsx               # site-wide custom cursor
    HitboxLayer.tsx                 # cursor scale-up targets for interactive elements
    LiveTrace.tsx                    # scroll-synced trace-line signature under the nav
    SoundToggle.tsx                   # mute/unmute control for the audio layer
  lib/
    pointer.ts                     # shared pointermove singleton (CustomCursor)
    audio.ts                        # runtime-synthesised click + per-section note
    synth.ts                        # Karplus-Strong pluck + click synthesis math
    magnetic.ts                      # magnetic-pull hover effect for a few CTAs
    trace.ts                          # pub/sub feeding LiveTrace's pulses
    motion.ts                        # shared Framer Motion variants/tokens
scripts/
  prerender.mjs                  # post-build: renders the SPA in headless Chrome
                                    # and bakes the DOM into dist/index.html, so
                                    # crawlers that don't run JS see real content
```

## Out of scope

Not part of the current implementation:

- Backend (Hono + tRPC) — separate future plan.
- Docker containerization — separate future plan.
