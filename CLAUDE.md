# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
bun install           # install deps (also triggers puppeteer's Chrome download — see Prerendering)
bun run dev            # dev server, http://localhost:5173
bun run build            # production build → dist/, then prerendered (see Prerendering)
bun run preview            # preview the production build locally
bun run typecheck            # tsc --noEmit
bun run test                   # run the full Vitest suite once
bunx vitest run src/lib/synth.test.ts   # run a single test file
bunx vitest run -t "has exactly one note per section"   # run a single test by name
```

No lint script is configured.

## Architecture

Single-page React 19 + Vite + TypeScript site (no router — one route, sections
navigated by anchor scroll). Styling is Tailwind CSS v4 via `@tailwindcss/vite`
(zero-config); design tokens (typography, spacing, color) live in
`src/index.css`'s `@theme` block, documented further in the
`portfolio-design-system` Claude skill.

**Section registry.** `src/content/sections.ts` exports `SECTIONS`, the
single ordered source of truth for the page's sections (id + label). `Nav`
reads it to render links and track the active section via
`IntersectionObserver`; the audio layer reads the active section's index to
pick which note to play. Adding/reordering a section means updating this
registry — its `id`s must match the `id` passed to `<Section>` in each
section component. `src/components/Section.tsx` is the shared section shell
(heading, eyebrow, scroll-triggered `staggerContainer`/`fadeUp` reveal via
Framer Motion `whileInView`); most sections in `App.tsx` are thin wrappers
around it.

**Global overlay layers**, mounted once in `App.tsx` alongside the sections,
each own one cross-cutting concern:
- `CustomCursor.tsx` — replaces the system cursor (pointer-fine, non-reduced-motion
  devices only), reading a shared lerped pointer position.
- `HitboxLayer.tsx` — a portal-rendered hover ring + click-burst particle
  effect for any element marked `data-hitbox` (add `data-no-ring` to suppress
  just the ring, e.g. on the nav links).
- `src/lib/pointer.ts` — one page-wide `pointermove` listener
  (`initPointer()`, called once in `App.tsx`), exposing `pointerX`/`pointerY`
  Framer Motion values that `CustomCursor` consumes.
- `src/lib/audio.ts` — runtime-synthesised sound (no audio files): a
  filtered-noise click on generic link/button `pointerdown` (delegated, one
  listener for the whole page), a distinct blip for `data-hitbox` elements,
  and one Karplus-Strong plucked note per section (`src/lib/synth.ts`) played
  as the active section changes, voicing an Em add9 chord across `SECTIONS`.
  Muted by default until the visitor opts in (`SoundToggle`); an
  `AudioContext` is only ever created/resumed from a real user gesture.

**Reduced motion / mobile** are read live, not just at mount:
`useLiveReducedMotion()` and `useIsMobile()` in `src/lib/motion.ts` both
subscribe to `matchMedia` `change` events so a mid-session OS toggle or
DevTools resize is caught. Components with meaningfully different reduced-
motion behavior (not just "skip the animation") branch early, e.g.
`AboutSection`'s scroll-pinned layout vs. its static fallback.

**Prerendering.** `bun run build` runs `vite build && node scripts/prerender.mjs`.
The script boots the built app with `vite preview`, loads it in headless
Chrome (`puppeteer`), waits for it to fully render, and overwrites
`dist/index.html` with the resulting DOM — this is a client-rendered SPA, so
without this step crawlers that don't execute JS (search engines, AI
scrapers) would see an empty `#root`. `puppeteer` is a `trustedDependency`
in `package.json` because Bun skips postinstall scripts by default, and that
postinstall is what downloads Chrome for Testing.

## Further docs

- `README.md` — stack summary and project structure.
- `STACK.md` — stack/tooling detail, per-feature spec/plan pointers, and a
  history note on two removed interactions (dragon cursor text effect, edge-lane
  scroll car) — read it before assuming an old `docs/superpowers/specs/*`
  document still describes current behavior.
- `docs/superpowers/` — per-feature specs, implementation plans, and task
  logs from past build sessions.
