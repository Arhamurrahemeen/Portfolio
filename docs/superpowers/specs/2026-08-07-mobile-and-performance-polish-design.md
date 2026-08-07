# Mobile & Performance Polish Pass — Design

## Problem

Two complaints from real usage:

1. Images are slow to load.
2. Mobile has specific, reproducible bugs: the About section is cut short and its
   pinned side rail eats too much width; there's no Instagram link in the footer;
   and on desktop, clicking/tabbing buttons shows an ugly orange border instead
   of the intended teal focus ring.

## Root causes

- **Images**: every `<img>` ships a single fixed-size JPG/PNG (`src/assets/*`).
  A phone downloads the same bytes as a desktop. No `srcset`, no modern format,
  no explicit `width`/`height` (layout-shift risk). The 9-photo Field Notes
  filmstrip is the worst offender.
- **About section width**: `AboutSection.tsx` uses `grid-cols-[120px_1fr]` with
  no responsive breakpoint — every other multi-column section in this codebase
  (`ExperienceSection.tsx`, `SkillsSection.tsx`, `HeroSection.tsx`) follows a
  `grid-cols-1 sm:grid-cols-[...]` convention. About is the one outlier.
- **About section cut short**: the sticky pin container uses `h-screen` (100vh),
  which doesn't account for mobile browser chrome (address bar), so content
  gets clipped on real phones. `ProjectsSection.tsx` has the identical
  sticky-pin + `h-screen` pattern and is exposed to the same bug even though
  it wasn't reported.
- **Missing Instagram link**: `Footer.tsx` only lists LinkedIn and GitHub; no
  Instagram entry exists.
- **Orange focus ring**: every interactive element already applies a correct
  custom `focus-visible:ring-2 ring-[var(--color-ring)]` (teal), but nothing
  suppresses the browser's own default outline underneath it, so the native
  outline (rendered in the user's OS/browser accent color — orange) shows
  through.
- **Repo bloat**: a top-level `/assets` folder holds original, unoptimized
  source images (e.g. 2.5M `Drone.JPG`, 948K `RoboSoccer.PNG`) that aren't
  referenced anywhere in the build — `src/assets` already has the real,
  smaller versions.

## Design

### 1. Responsive image pipeline

Add `vite-imagetools` as a dev dependency. It transforms imported images at
build time into WebP plus multiple width variants (e.g. 400/800/1200px)
without hand-maintaining derivative files. Components import images through
its query API and render `<img srcset sizes>` so a phone requests a
phone-sized WebP instead of today's fixed desktop-sized file.

Applies to:
- `HeroSection.tsx` — hero processor graphic
- `FieldNotesSection.tsx` — all 9 filmstrip photos
- `OffTheClockSection.tsx` — RX-7 image

Explicit `width`/`height` are added alongside every `<img>` so the browser
reserves layout space before the image loads (prevents layout shift).
`loading="lazy"` is kept where already present.

### 2. About section mobile layout

Two changes to `AboutSection.tsx`, both scoped to the pinned-scroll container:

- `grid-cols-[120px_1fr]` → `grid-cols-1 sm:grid-cols-[120px_1fr]`. The
  decorative "About — Pinned" progress rail (`PinRail`) is hidden below the
  `sm` breakpoint (`hidden sm:flex`) so mobile gives its full width to the
  actual bio text and stats — matching the stacking convention already used
  by `ExperienceSection.tsx` and `SkillsSection.tsx`.
- `h-screen` → `h-dvh` on the sticky pin container, so the pinned viewport
  height tracks the *visible* mobile viewport instead of the nominal 100vh
  that ignores browser chrome. Applied to `ProjectsSection.tsx`'s sticky pin
  container too, since it has the identical pattern and would hit the same
  bug under the same conditions.

No change to the scroll-progress logic (`useScroll`, `COUNT_START`/`COUNT_END`)
— only the container's responsive classes change.

### 3. Footer Instagram link

One new entry in the existing social-links array in `Footer.tsx`:
`{ label: 'Instagram', href: 'https://www.instagram.com/arham_urrahemeen/' }`,
rendered through the same existing link markup/styling as LinkedIn and GitHub.

### 4. Global focus-ring fix

One rule added to `src/index.css`:

```css
:focus:not(:focus-visible) {
  outline: none;
}
:focus-visible {
  outline: none;
}
```

This removes the browser's native default outline in both the mouse-click
case (`:focus` without `:focus-visible`) and the keyboard case (where the
existing per-component `focus-visible:ring-2` Tailwind utility already
supplies the intended teal ring). No component-level changes needed since
every interactive element already follows the same `focus-visible:ring-2
ring-[var(--color-ring)]` convention.

### 5. Repo cleanup

Delete the top-level `/assets` folder. Confirmed unreferenced by the build
(`src/assets` holds the versions actually imported by components).

## Out of scope

- No CDN or external image host — `vite-imagetools` handles this at build
  time with zero runtime dependency.
- No lazy-loading library — native `loading="lazy"` (already in use) is
  sufficient alongside the new responsive sources.
- No mobile nav rework (hamburger menu, etc.) — the existing horizontally
  scrolling nav wasn't reported as broken.
- No changes to the About section's scroll-jack/pin mechanic itself, stats
  count-up logic, or content copy.

## Testing

- `npm run build` succeeds with `vite-imagetools` wired in; inspect built
  `dist/assets` for generated WebP variants.
- Manual check in a mobile viewport (DevTools device toolbar, real phone if
  available): About section content fully visible without clipping, pin rail
  hidden, Field Notes images visibly smaller/faster on throttled network.
  Verify `h-dvh` fix on Projects section too.
- Manual check on desktop: click a button, confirm ring is teal, not orange.
- Footer shows a working Instagram link.
- `npm run typecheck` and `npm test` still pass.
