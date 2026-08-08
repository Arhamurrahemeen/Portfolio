# Mobile & Performance Polish Pass Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix slow image loading, two About-section mobile layout bugs, a missing footer link, and a native-focus-ring visual bug; delete a dead asset folder.

**Architecture:** Add `vite-imagetools` as a build-time Vite plugin that generates WebP + width-variant images from the existing source files, consumed via `<picture>` elements in the three components that render photos. Fix the About/Projects sticky-pin containers to use responsive grid columns and `h-dvh` instead of `h-screen`. Everything else is a small, independent, single-file change.

**Tech Stack:** Vite 8, React 19, TypeScript, Tailwind CSS v4, Bun (package manager + script runner), `vite-imagetools` (new dev dependency).

## Global Constraints

- Package manager is Bun — use `bun add`, `bun run <script>`, not npm/yarn.
- `vite-imagetools` is the only new dependency, and it's dev-only (build-time transform, ships no runtime code).
- No CDN or external image host.
- This codebase has no component-rendering test setup (vitest runs with `environment: 'node'`, no `@testing-library/react`) — existing tests cover pure logic only (`falloff.test.ts`, `synth.test.ts`, `sections.test.ts`). Don't introduce one for this pass. Verification for UI changes is `bun run typecheck`, `bun run build`, and a manual check in the dev server / browser DevTools mobile emulation, matching how every other UI change in this repo has been verified.
- Every interactive element already uses `focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2` — don't change that convention, only suppress the native outline underneath it.
- No changes to the About section's scroll-jack mechanic, `COUNT_START`/`COUNT_END` stats logic, or copy.
- No mobile nav rework.

---

### Task 1: Wire up `vite-imagetools` and convert the Hero image

**Files:**
- Modify: `vite.config.ts`
- Create: `src/vite-imagetools.d.ts`
- Modify: `src/components/hero/HeroSection.tsx:5` (import), `:54` (JSX)

**Interfaces:**
- Produces: the ambient module pattern `declare module '*&as=picture'` — any import whose specifier ends in `&as=picture` resolves to `{ img: { src: string }, sources: Record<string, string> }`. Tasks 2 and 3 rely on this same declaration; no new type file is needed for them.

- [ ] **Step 1: Add the dependency**

```bash
bun add -d vite-imagetools
```

- [ ] **Step 2: Wire the plugin into Vite config**

Edit `vite.config.ts`:

```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { imagetools } from 'vite-imagetools'

export default defineConfig({
  plugins: [react(), tailwindcss(), imagetools()],
  test: {
    environment: 'node',
  },
})
```

- [ ] **Step 3: Add the TypeScript ambient module declaration**

Create `src/vite-imagetools.d.ts`:

```ts
declare module '*&as=picture' {
  const picture: {
    img: { src: string }
    sources: Record<string, string>
  }
  export default picture
}
```

- [ ] **Step 4: Convert the Hero image import and JSX**

`src/assets/hero-processor.png` is 800×382 with an alpha channel (it's a graphic, not a photo), so the fallback format must stay PNG (JPEG has no transparency) — request `format=webp;png`.

In `src/components/hero/HeroSection.tsx`, replace the import on line 5:

```ts
import heroProcessor from '../../assets/hero-processor.png?w=400;800&format=webp;png&as=picture'
```

Replace the `<img>` on line 54:

```tsx
<picture>
  <source
    type="image/webp"
    srcSet={heroProcessor.sources.webp}
    sizes="(min-width: 1024px) 512px, 280px"
  />
  <img
    src={heroProcessor.img.src}
    alt=""
    width={800}
    height={382}
    className="w-full h-auto"
  />
</picture>
```

- [ ] **Step 5: Typecheck**

Run: `bun run typecheck`
Expected: PASS (no errors resolving the `?w=...&as=picture` import or the `picture.sources.webp` / `picture.img.src` property accesses).

- [ ] **Step 6: Build and confirm generated variants**

Run: `bun run build`
Expected: build succeeds. Then check the output:

```bash
ls dist/assets | grep -i hero-processor
```

Expected: multiple files for `hero-processor` — at least one `.webp` and one `.png`, at two different widths.

- [ ] **Step 7: Manual visual check**

Run: `bun run dev`, open the site in a browser, confirm the Hero image still renders correctly (same position, same look) and there's no layout jump on load.

- [ ] **Step 8: Commit**

```bash
git add vite.config.ts src/vite-imagetools.d.ts src/components/hero/HeroSection.tsx package.json bun.lock
git commit -m "perf: generate responsive WebP images via vite-imagetools, starting with Hero"
```

---

### Task 2: Convert the Field Notes filmstrip to responsive `<picture>` images

**Files:**
- Modify: `src/components/FieldNotesSection.tsx`

**Interfaces:**
- Consumes: the `'*&as=picture'` ambient type from Task 1 (`{ img: { src: string }, sources: Record<string, string> }`).

- [ ] **Step 1: Convert all 9 imports to the `picture` directive**

The filmstrip displays every photo at a fixed `w-[250px]` CSS width, so 250/500/750 covers 1x/2x/3x pixel density. All 9 sources are photos (no transparency needed) — fallback format is `jpg`.

In `src/components/FieldNotesSection.tsx`, replace the import block (lines 4-12):

```ts
import pacKamra from '../assets/pac-kamra.jpg?w=250;500;750&format=webp;jpg&as=picture'
import arduinoWorkshop from '../assets/arduino-workshop.jpg?w=250;500;750&format=webp;jpg&as=picture'
import lineFollowerRobot from '../assets/line-follower-robot.jpg?w=250;500;750&format=webp;jpg&as=picture'
import robosoccer from '../assets/robosoccer.jpg?w=250;500;750&format=webp;jpg&as=picture'
import drone from '../assets/drone.jpg?w=250;500;750&format=webp;jpg&as=picture'
import battleOfBands from '../assets/battle-of-bands.jpg?w=250;500;750&format=webp;jpg&as=picture'
import ublHackathon from '../assets/ubl-hackathon.jpg?w=250;500;750&format=webp;jpg&as=picture'
import twinlabElxr from '../assets/twinlab-elxr.jpeg?w=250;500;750&format=webp;jpg&as=picture'
import twinlabShield from '../assets/twinlab-shield.jpg?w=250;500;750&format=webp;jpg&as=picture'
```

- [ ] **Step 2: Rename the `RECEIPTS` field and update the render**

Replace the rest of the file (from `const RECEIPTS` to the end):

```tsx
const RECEIPTS = [
  { picture: pacKamra, title: 'PAC Kamra Internship', caption: 'IT & Networking, Aug–Oct 2025' },
  { picture: arduinoWorkshop, title: 'Arduino Workshop', caption: 'Ran a hands-on session on microcontroller basics' },
  { picture: lineFollowerRobot, title: 'Line Follower Robot', caption: 'Built on an Arduino Uno with IR sensors' },
  { picture: robosoccer, title: 'RoboSoccer', caption: 'Competition robot, built with the team' },
  { picture: drone, title: 'IoT Quadcopter', caption: 'STM32 flight controller, built and flown' },
  { picture: battleOfBands, title: 'Battle of the Bands', caption: 'Playing lead guitar with Firaaq' },
  { picture: ublHackathon, title: 'UBL National Innovation Hackathon', caption: 'National Incubation Center, Karachi' },
  { picture: twinlabElxr, title: 'ELXR Hackathon 2026', caption: 'Second Runner-Up, with TwinLab' },
  { picture: twinlabShield, title: 'ELXR Hackathon 2026', caption: 'The trophy' },
]

export function FieldNotesSection() {
  return (
    <Section id="field-notes" title="Some receipts" eyebrow="Field notes">
      <div className="filmstrip-scroll flex gap-5 overflow-x-auto snap-x snap-proximity pb-4 -mx-6 px-6">
        {RECEIPTS.map(({ picture, title, caption }, index) => (
          <motion.figure
            key={`${title}-${index}`}
            variants={fadeUp}
            className="w-[250px] shrink-0 snap-start"
          >
            <picture>
              <source type="image/webp" srcSet={picture.sources.webp} sizes="250px" />
              <img
                src={picture.img.src}
                alt={title}
                loading="lazy"
                className="w-full aspect-[4/5] object-cover rounded-[var(--radius-lg)] border border-[var(--color-border)]"
              />
            </picture>
            <figcaption className="mt-2">
              <p className="font-semibold text-[15px]">{title}</p>
              <p className="text-[13px] text-[var(--color-fg-muted)]">{caption}</p>
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </Section>
  )
}
```

- [ ] **Step 3: Typecheck**

Run: `bun run typecheck`
Expected: PASS.

- [ ] **Step 4: Build and confirm generated variants**

Run: `bun run build`, then:

```bash
ls dist/assets | grep -i pac-kamra
```

Expected: `.webp` and `.jpg` files at 250/500/750 widths.

- [ ] **Step 5: Manual visual check**

Run: `bun run dev`, scroll to the Field Notes filmstrip, confirm all 9 photos render, and in browser DevTools' network throttling (Fast 3G) confirm images load noticeably faster than before.

- [ ] **Step 6: Commit**

```bash
git add src/components/FieldNotesSection.tsx
git commit -m "perf: serve responsive WebP images in the Field Notes filmstrip"
```

---

### Task 3: Convert the RX-7 image to WebP

**Files:**
- Modify: `src/components/OffTheClockSection.tsx:6` (import), `:105` (JSX)

**Interfaces:**
- Consumes: the `'*&as=picture'` ambient type from Task 1.

`src/assets/rx7-top.png` is 220×96 and already displayed at `max-w-[220px]` — it's already at its display size, so this only needs a format conversion (WebP), not width variants. It may have transparency (PNG cutout), so the fallback format stays `png`.

- [ ] **Step 1: Convert the import**

In `src/components/OffTheClockSection.tsx`, replace line 6:

```ts
import rx7 from '../assets/rx7-top.png?format=webp;png&as=picture'
```

- [ ] **Step 2: Replace the `<img>` with `<picture>`**

Replace line 105:

```tsx
<picture>
  <source type="image/webp" srcSet={rx7.sources.webp} />
  <img
    src={rx7.img.src}
    alt="Arham's Mazda RX-7"
    width={220}
    height={96}
    className="w-full max-w-[220px]"
  />
</picture>
```

- [ ] **Step 3: Typecheck**

Run: `bun run typecheck`
Expected: PASS.

- [ ] **Step 4: Build and verify**

Run: `bun run build`, then `ls dist/assets | grep -i rx7-top`.
Expected: a `.webp` and a `.png` file present.

- [ ] **Step 5: Manual visual check**

Run: `bun run dev`, scroll to "Off the clock", confirm the RX-7 image still renders inside the tilt card correctly.

- [ ] **Step 6: Commit**

```bash
git add src/components/OffTheClockSection.tsx
git commit -m "perf: serve WebP RX-7 image with PNG fallback"
```

---

### Task 4: Fix About section mobile layout (pin rail width + clipped content)

**Files:**
- Modify: `src/components/AboutSection.tsx:38` (grid container), `:59` (PinRail wrapper)
- Modify: `src/components/ProjectsSection.tsx:48` (sticky pin container)

**Interfaces:**
- None — self-contained className changes, no signature changes.

- [ ] **Step 1: Make the About grid responsive and switch to `h-dvh`**

In `src/components/AboutSection.tsx`, replace line 38:

```tsx
        <div className="sticky top-0 grid h-dvh grid-cols-1 sm:grid-cols-[120px_1fr] overflow-hidden bg-[var(--color-bg-subtle)] px-6">
```

This matches the `grid-cols-1 sm:grid-cols-[...]` convention already used in `ExperienceSection.tsx`, `SkillsSection.tsx`, and `HeroSection.tsx`. `h-dvh` (dynamic viewport height) replaces `h-screen` (static 100vh) so the pinned container's height tracks the actually-visible mobile viewport instead of the nominal one that ignores the browser's address bar — this is what was clipping the content.

- [ ] **Step 2: Hide the decorative pin rail below the `sm` breakpoint**

In the same file, find the `PinRail` function (around line 59) and change its wrapper div's className:

```tsx
    <div className="hidden sm:flex flex-col items-center justify-between py-12">
```

(Only the `className` changes — from `"flex flex-col items-center justify-between py-12"` to `"hidden sm:flex flex-col items-center justify-between py-12"`. Nothing else in `PinRail` changes.)

- [ ] **Step 3: Apply the same `h-dvh` fix to Projects section**

`ProjectsSection.tsx` has the identical sticky-pin + `h-screen` pattern and would hit the same mobile-clipping bug under the same conditions. In `src/components/ProjectsSection.tsx`, replace line 48:

```tsx
        <div className="sticky top-0 h-dvh overflow-hidden flex flex-col justify-center">
```

- [ ] **Step 4: Typecheck**

Run: `bun run typecheck`
Expected: PASS.

- [ ] **Step 5: Manual check — mobile viewport**

Run: `bun run dev`, open browser DevTools, switch to a mobile device emulation (e.g. iPhone 12, 390×844). Scroll through the About section:
- Confirm the "About — Pinned" rail is not visible.
- Confirm the heading, bio text, and stats row are fully visible without being cut off at the bottom.
- Scroll through Projects and confirm it still pins and horizontally scrolls correctly.

- [ ] **Step 6: Manual check — desktop viewport**

Switch DevTools back to a desktop width (or resize the real browser window wide). Confirm the About section's pin rail (with the "About — Pinned" vertical label and live percentage) is visible again, unchanged from before this task.

- [ ] **Step 7: Commit**

```bash
git add src/components/AboutSection.tsx src/components/ProjectsSection.tsx
git commit -m "fix: stop About pin rail from crowding mobile, fix content clipping via h-dvh"
```

---

### Task 5: Add Instagram link to the footer

**Files:**
- Modify: `src/components/Footer.tsx:4-8`

**Interfaces:**
- None.

- [ ] **Step 1: Add the link**

In `src/components/Footer.tsx`, replace the `LINKS` array:

```ts
const LINKS = [
  { label: 'Email', href: 'mailto:arhamurrahemeen@gmail.com' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/muhammad-arham-rajput' },
  { label: 'GitHub', href: 'https://github.com/Arhamurrahemeen' },
  { label: 'Instagram', href: 'https://www.instagram.com/arham_urrahemeen/' },
]
```

- [ ] **Step 2: Typecheck**

Run: `bun run typecheck`
Expected: PASS.

- [ ] **Step 3: Manual visual check**

Run: `bun run dev`, scroll to the footer, confirm four links render (Email, LinkedIn, GitHub, Instagram) and the Instagram link opens `https://www.instagram.com/arham_urrahemeen/`.

- [ ] **Step 4: Commit**

```bash
git add src/components/Footer.tsx
git commit -m "content: add Instagram link to footer"
```

---

### Task 6: Suppress the native browser focus outline

**Files:**
- Modify: `src/index.css`

**Interfaces:**
- None.

- [ ] **Step 1: Add the global rule**

In `src/index.css`, add this immediately after the `body { ... }` block (after line 62):

```css

:focus:not(:focus-visible) {
  outline: none;
}

:focus-visible {
  outline: none;
}
```

The first rule removes the browser's native default outline for mouse/pointer-triggered focus (the orange ring you're seeing). The second removes it for the keyboard-triggered case too, since every interactive element in this codebase already applies its own `focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2` Tailwind utility as the real, intentional focus indicator — this rule just stops the native ring from rendering underneath/alongside it.

- [ ] **Step 2: Build**

Run: `bun run build`
Expected: PASS (this is a pure CSS addition — no logic to typecheck).

- [ ] **Step 3: Manual check**

Run: `bun run dev`. Click a button (e.g. a nav link or hero CTA) with the mouse — confirm no ring appears at all (the click-focus case). Then press Tab repeatedly from the top of the page — confirm the teal `--color-ring` ring appears on each focused element, and nothing orange appears at any point.

- [ ] **Step 4: Commit**

```bash
git add src/index.css
git commit -m "fix: suppress native browser focus outline, keep custom focus-visible ring"
```

---

### Task 7: Delete the dead top-level `/assets` folder

**Files:**
- Delete: `assets/` (entire directory — `Battle_of_bands.jfif`, `Dragon-removebg-preview.png`, `Drone.JPG`, `LFR.PNG`, `Mazda_RX_7-removebg-preview.png`, `My_Arduino_Workshop.jfif`, `PAC_Kamra.jfif`, `RoboSoccer.PNG`, `TwinLab_ELXR.jpeg`, `TwinLab_Shield.jpg`, `UBL_Hackathon.jfif`, `hero-processor.png`)

**Interfaces:**
- None.

- [ ] **Step 1: Confirm nothing in `src` references the top-level folder**

Run: `grep -rn "\.\./\.\./assets\|'\.\./assets\|\"\.\./assets" src` (adjust as needed) or simply confirm every import in `src/components/**/*.tsx` points at `src/assets/...`, never the top-level `assets/...`. (Already verified during design — all component imports use `src/assets`.)

- [ ] **Step 2: Delete the folder**

```bash
git rm -r assets/
```

- [ ] **Step 3: Build**

Run: `bun run build`
Expected: PASS — proves nothing in the build depended on the deleted folder.

- [ ] **Step 4: Commit**

```bash
git commit -m "chore: remove unused top-level /assets folder (originals now optimized in src/assets)"
```

---

## Final verification

After all 7 tasks:

- [ ] Run `bun run typecheck` — PASS
- [ ] Run `bun test` — PASS (unrelated existing tests still green)
- [ ] Run `bun run build` — PASS
- [ ] Manual pass in a mobile-width browser: About section fully visible, no orange focus ring anywhere, footer has Instagram, Field Notes photos visibly load faster.
