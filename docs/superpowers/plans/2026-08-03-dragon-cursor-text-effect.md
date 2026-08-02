# Dragon Cursor Text Effect Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the About-section-scoped "dragon cursor" effect — a custom cursor graphic that replaces the system pointer while per-character text repels away from it and snaps back on distance — on top of a freshly scaffolded Vite + React + Tailwind app.

**Architecture:** A Vite + React + TypeScript app (Bun as package manager/runtime) with Tailwind v4 wired to the portfolio-design-system tokens, plus one self-contained feature module (`src/components/dragon-cursor/`) composed of a pure falloff function, a Pretext-backed character-layout calculator, a pointer-tracking hook, and a component that crossfades real text with an animated decorative character layer.

**Tech Stack:** Bun, Vite, React 18, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), Framer Motion, `@chenglou/pretext`, Vitest.

## Global Constraints

- Spacing: use Tailwind's default spacing utilities only (`p-2`/`gap-4`/`py-6`/etc. — Tailwind v4's default `--spacing` unit is 4px, so every standard numbered utility already lands on the project's 8px grid). No arbitrary-value spacing (`p-[18px]`).
- Typography: use Tailwind's default `text-xs` through `text-7xl` utilities only — this project's type scale (per `portfolio-design-system` skill) is that exact stock scale. No arbitrary text sizes.
- Color: only three token roles — `primary`, `neutral`, `accent` — defined as OKLCH ramps in `src/index.css`'s `@theme` block, per `~/.claude/skills/portfolio-design-system/references/design-tokens.md`. No hand-picked hex values anywhere.
- Animation: Framer Motion only. The app root wraps everything in `<MotionConfig reducedMotion="user">`.
- The dragon graphic is a placeholder shape (`DragonSvgPlaceholder`) for this plan — real artwork is explicitly out of scope (see spec's Assets section; the reference image is copyrighted to a third party and must never be copied in).
- Backend (Bun+Hono+tRPC) is out of scope for this plan — this feature is purely client-side. Scaffolding it is a separate future plan.
- Spec: `docs/superpowers/specs/2026-08-03-dragon-cursor-text-effect-design.md` — every task below traces back to a section of it.

---

### Task 1: Scaffold the Vite + React + TypeScript + Tailwind app

**Files:**
- Modify: `package.json` (root)
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/index.css`
- Create: `.gitignore`

**Interfaces:**
- Produces: a working Vite dev server (`bun run dev`) and production build (`bun run build`) that later tasks add components into.

- [ ] **Step 1: Install Bun (if not already available)**

Run (Windows PowerShell): `powershell -c "irm bun.sh/install.ps1 | iex"`, then restart the shell and verify:

Run: `bun --version`
Expected: prints a version number (e.g. `1.x.x`)

- [ ] **Step 2: Add a `.gitignore`**

```gitignore
node_modules
dist
*.local
```

- [ ] **Step 3: Update `package.json`**

Keep the existing `framer-motion` dependency and add project metadata + scripts:

```json
{
  "name": "portfolio",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "typecheck": "tsc --noEmit",
    "test": "vitest run"
  },
  "dependencies": {
    "framer-motion": "^12.43.0"
  }
}
```

- [ ] **Step 4: Install dependencies**

Run: `bun add react react-dom`
Run: `bun add -d vite @vitejs/plugin-react typescript @types/react @types/react-dom tailwindcss @tailwindcss/vite vitest`

- [ ] **Step 5: Write `vite.config.ts`**

```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'node',
  },
})
```

- [ ] **Step 6: Write `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "Bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "types": ["vite/client"]
  },
  "include": ["src"]
}
```

- [ ] **Step 7: Write `index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Portfolio</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 8: Write `src/index.css` (Tailwind import only for now — tokens added in Task 2)**

```css
@import "tailwindcss";
```

- [ ] **Step 9: Write `src/App.tsx`**

```tsx
export default function App() {
  return (
    <main>
      <h1 className="text-3xl font-semibold">Portfolio</h1>
    </main>
  )
}
```

- [ ] **Step 10: Write `src/main.tsx`**

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import App from './App'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </StrictMode>,
)
```

- [ ] **Step 11: Verify the build**

Run: `bun run build`
Expected: completes with no errors, produces a `dist/` folder.

Run: `bun run typecheck`
Expected: no type errors.

- [ ] **Step 12: Commit**

```bash
git add package.json vite.config.ts tsconfig.json index.html src .gitignore bun.lockb
git commit -m "chore: scaffold Vite + React + TS + Tailwind app"
```

---

### Task 2: Wire portfolio-design-system tokens into Tailwind

**Files:**
- Modify: `src/index.css`

**Interfaces:**
- Consumes: nothing from earlier tasks besides the working build from Task 1.
- Produces: `--color-primary-*`, `--color-neutral-*`, `--color-accent-*`, `--color-bg`, `--color-bg-subtle`, `--color-fg`, `--color-fg-muted`, `--color-border`, `--color-ring`, `--radius-sm/md/lg/xl`, `--shadow-sm/md` CSS custom properties, usable both as Tailwind utilities (`bg-primary-500`, `rounded-lg`) and via `var(--color-fg)` in inline styles — consumed by Task 7's `DragonCursorText`/`AboutSection`.

- [ ] **Step 1: Replace `src/index.css` with the full token set**

Values below match `~/.claude/skills/portfolio-design-system/references/design-tokens.md` exactly (radius/shadow/color — spacing and type scale are already covered by Tailwind v4's stock defaults, so they aren't redefined here).

```css
@import "tailwindcss";

@theme {
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 24px;

  --shadow-sm: 0 1px 2px oklch(0% 0 0 / 0.04);
  --shadow-md: 0 8px 24px oklch(0% 0 0 / 0.08);

  --color-primary-50: oklch(97% 0.02 260);
  --color-primary-100: oklch(93% 0.04 260);
  --color-primary-200: oklch(86% 0.06 260);
  --color-primary-300: oklch(76% 0.09 260);
  --color-primary-400: oklch(65% 0.12 260);
  --color-primary-500: oklch(55% 0.14 260);
  --color-primary-600: oklch(47% 0.13 260);
  --color-primary-700: oklch(39% 0.11 260);
  --color-primary-800: oklch(31% 0.09 260);
  --color-primary-900: oklch(22% 0.06 260);

  --color-neutral-50: oklch(98% 0.003 260);
  --color-neutral-100: oklch(95% 0.004 260);
  --color-neutral-200: oklch(90% 0.005 260);
  --color-neutral-300: oklch(82% 0.006 260);
  --color-neutral-400: oklch(68% 0.007 260);
  --color-neutral-500: oklch(55% 0.008 260);
  --color-neutral-600: oklch(42% 0.008 260);
  --color-neutral-700: oklch(32% 0.007 260);
  --color-neutral-800: oklch(22% 0.006 260);
  --color-neutral-900: oklch(14% 0.005 260);
  --color-neutral-950: oklch(9% 0.004 260);

  --color-accent-400: oklch(72% 0.19 40);
  --color-accent-500: oklch(63% 0.21 40);
  --color-accent-600: oklch(54% 0.19 40);
}

:root {
  --color-bg: var(--color-neutral-50);
  --color-bg-subtle: var(--color-neutral-100);
  --color-fg: var(--color-neutral-900);
  --color-fg-muted: var(--color-neutral-600);
  --color-border: var(--color-neutral-200);
  --color-ring: var(--color-primary-500);
}

@media (prefers-color-scheme: dark) {
  :root {
    --color-bg: var(--color-neutral-950);
    --color-bg-subtle: var(--color-neutral-900);
    --color-fg: var(--color-neutral-50);
    --color-fg-muted: var(--color-neutral-400);
    --color-border: var(--color-neutral-800);
  }
}

body {
  margin: 0;
  background: var(--color-bg);
  color: var(--color-fg);
  /* font pairing not yet decided (out of scope for this feature) — plain
     system stack until the design-system skill's typography pairing is chosen */
  font-family: system-ui, sans-serif;
}
```

- [ ] **Step 2: Update `src/App.tsx` to prove the tokens resolve**

```tsx
export default function App() {
  return (
    <main className="min-h-screen bg-[var(--color-bg)] text-[var(--color-fg)]">
      <h1 className="text-3xl font-semibold p-6">Portfolio</h1>
    </main>
  )
}
```

- [ ] **Step 3: Verify**

Run: `bun run build`
Expected: completes with no errors.

Run: `bun run dev`, open the printed local URL in a browser, confirm the page background/text use the neutral tokens (not browser default black-on-white) and toggling OS dark mode flips `--color-bg`/`--color-fg`. Stop the dev server after checking.

- [ ] **Step 4: Commit**

```bash
git add src/index.css src/App.tsx
git commit -m "feat: wire portfolio-design-system tokens into Tailwind theme"
```

---

### Task 3: `falloff` pure function (TDD)

**Files:**
- Create: `src/components/dragon-cursor/falloff.ts`
- Create: `src/components/dragon-cursor/falloff.test.ts`

**Interfaces:**
- Produces: `falloff(distance: number, options: { radius: number; strength: number }): number` — consumed by Task 7's `Character` component.

- [ ] **Step 1: Write the failing test**

```ts
// src/components/dragon-cursor/falloff.test.ts
import { describe, expect, it } from 'vitest'
import { falloff } from './falloff'

describe('falloff', () => {
  const options = { radius: 80, strength: 24 }

  it('returns full strength at distance 0', () => {
    expect(falloff(0, options)).toBe(24)
  })

  it('returns 0 at the radius edge', () => {
    expect(falloff(80, options)).toBe(0)
  })

  it('returns 0 beyond the radius', () => {
    expect(falloff(120, options)).toBe(0)
  })

  it('decreases monotonically between 0 and the radius', () => {
    const near = falloff(20, options)
    const mid = falloff(40, options)
    const far = falloff(60, options)
    expect(near).toBeGreaterThan(mid)
    expect(mid).toBeGreaterThan(far)
  })
})
```

- [ ] **Step 2: Run the test, verify it fails**

Run: `bun run test`
Expected: FAIL — `Cannot find module './falloff'` (file doesn't exist yet).

- [ ] **Step 3: Implement `falloff.ts`**

```ts
// src/components/dragon-cursor/falloff.ts
export interface FalloffOptions {
  radius: number
  strength: number
}

export function falloff(distance: number, { radius, strength }: FalloffOptions): number {
  if (distance >= radius) return 0
  if (distance <= 0) return strength
  return strength * (1 - distance / radius)
}
```

- [ ] **Step 4: Run the test, verify it passes**

Run: `bun run test`
Expected: PASS — 4 tests passing.

- [ ] **Step 5: Commit**

```bash
git add src/components/dragon-cursor/falloff.ts src/components/dragon-cursor/falloff.test.ts
git commit -m "feat: add distance falloff function for dragon cursor repel"
```

---

### Task 4: Character layout via Pretext

**Files:**
- Create: `src/components/dragon-cursor/characterLayout.ts`

**Interfaces:**
- Consumes: `@chenglou/pretext`'s `prepareWithSegments(text, font)` and `layoutWithLines(prepared, maxWidth, lineHeight)`, which return `{ lines: { text: string, width: number }[] }`.
- Produces: `computeCharacterLayout(text: string, font: string, maxWidth: number, lineHeight: number): PositionedChar[]`, where `PositionedChar = { char: string, line: number, x: number, y: number }` — consumed by Task 7's `DragonCursorText`.

**Note:** Pretext gives line-level layout (which text belongs on which line, and its width) but not per-character coordinates — that's the caller's job, same as the library's own canvas-rendering example. This task derives per-character x-offsets by measuring each grapheme with a single offscreen `<canvas>` 2D context (`measureText`), which does not touch document layout/reflow — it's a separate, cheap text-metrics call, consistent with why Pretext exists (canvas font engine as ground truth, no DOM geometry reads).

- [ ] **Step 1: Install Pretext**

Run: `bun add @chenglou/pretext`

- [ ] **Step 2: Write `characterLayout.ts`**

```ts
// src/components/dragon-cursor/characterLayout.ts
import { prepareWithSegments, layoutWithLines } from '@chenglou/pretext'

export interface PositionedChar {
  char: string
  line: number
  x: number
  y: number
}

const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

export function computeCharacterLayout(
  text: string,
  font: string,
  maxWidth: number,
  lineHeight: number,
): PositionedChar[] {
  const prepared = prepareWithSegments(text, font)
  const { lines } = layoutWithLines(prepared, maxWidth, lineHeight)

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return []
  ctx.font = font

  const positioned: PositionedChar[] = []
  lines.forEach((line, lineIndex) => {
    let x = 0
    for (const { segment } of segmenter.segment(line.text)) {
      positioned.push({ char: segment, line: lineIndex, x, y: lineIndex * lineHeight })
      x += ctx.measureText(segment).width
    }
  })

  return positioned
}
```

- [ ] **Step 3: Manual verification (no automated test — requires real canvas font metrics, not meaningful under jsdom)**

Temporarily add to `src/App.tsx`:

```tsx
import { computeCharacterLayout } from './components/dragon-cursor/characterLayout'

console.log(computeCharacterLayout('Hello world', '16px system-ui', 200, 24))
```

Run: `bun run dev`, open the browser console, confirm it logs an array of 11 objects (`H`,`e`,`l`,`l`,`o`,` `,`w`,`o`,`r`,`l`,`d`) with increasing `x` values on `line: 0` (or wrapping to `line: 1` if `200px` forces a wrap). Remove the temporary `console.log` import/call from `App.tsx` afterward.

- [ ] **Step 4: Commit**

```bash
git add package.json bun.lockb src/components/dragon-cursor/characterLayout.ts
git commit -m "feat: derive per-character layout from Pretext line breaks"
```

---

### Task 5: Pointer tracking hook

**Files:**
- Create: `src/components/dragon-cursor/usePointerRepulsion.ts`

**Interfaces:**
- Consumes: Framer Motion's `useMotionValue`.
- Produces: `usePointerRepulsion(containerRef: RefObject<HTMLElement | null>): { mouseX: MotionValue<number>, mouseY: MotionValue<number>, active: boolean }` — consumed by Task 6 (`DragonCursor`) and Task 7 (`DragonCursorText`, `Character`).

- [ ] **Step 1: Write `usePointerRepulsion.ts`**

```ts
// src/components/dragon-cursor/usePointerRepulsion.ts
import { useEffect, useState, type RefObject } from 'react'
import { useMotionValue, type MotionValue } from 'framer-motion'

export interface PointerRepulsion {
  mouseX: MotionValue<number>
  mouseY: MotionValue<number>
  active: boolean
}

export function usePointerRepulsion(
  containerRef: RefObject<HTMLElement | null>,
): PointerRepulsion {
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const [active, setActive] = useState(false)

  useEffect(() => {
    const node = containerRef.current
    if (!node) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    const handleMove = (event: PointerEvent) => {
      const rect = node.getBoundingClientRect()
      mouseX.set(event.clientX - rect.left)
      mouseY.set(event.clientY - rect.top)
    }
    const handleEnter = () => setActive(true)
    const handleLeave = () => setActive(false)

    node.addEventListener('pointermove', handleMove)
    node.addEventListener('pointerenter', handleEnter)
    node.addEventListener('pointerleave', handleLeave)
    return () => {
      node.removeEventListener('pointermove', handleMove)
      node.removeEventListener('pointerenter', handleEnter)
      node.removeEventListener('pointerleave', handleLeave)
    }
  }, [containerRef, mouseX, mouseY])

  return { mouseX, mouseY, active }
}
```

- [ ] **Step 2: Manual verification**

This hook has no pure-logic branch worth a unit test (it's event wiring + a media query gate); verify it in Task 7's integration instead, where it drives the visible effect.

- [ ] **Step 3: Commit**

```bash
git add src/components/dragon-cursor/usePointerRepulsion.ts
git commit -m "feat: add pointer tracking hook scoped to fine-pointer devices"
```

---

### Task 6: Dragon cursor graphic

**Files:**
- Create: `src/components/dragon-cursor/DragonSvgPlaceholder.tsx`
- Create: `src/components/dragon-cursor/DragonCursor.tsx`

**Interfaces:**
- Consumes: `mouseX`/`mouseY` from Task 5's `usePointerRepulsion`.
- Produces: `<DragonCursor mouseX={...} mouseY={...} visible={boolean} />` — consumed by Task 7's `DragonCursorText`.

- [ ] **Step 1: Write the placeholder graphic**

```tsx
// src/components/dragon-cursor/DragonSvgPlaceholder.tsx
export function DragonSvgPlaceholder() {
  return (
    <svg width={48} height={48} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path
        d="M24 4 L40 20 L32 44 L16 44 L8 20 Z"
        fill="var(--color-accent-500)"
        stroke="var(--color-neutral-900)"
        strokeWidth={2}
      />
    </svg>
  )
}
```

- [ ] **Step 2: Write the cursor wrapper**

```tsx
// src/components/dragon-cursor/DragonCursor.tsx
import { motion, useTransform, type MotionValue } from 'framer-motion'
import { DragonSvgPlaceholder } from './DragonSvgPlaceholder'

interface DragonCursorProps {
  mouseX: MotionValue<number>
  mouseY: MotionValue<number>
  visible: boolean
}

const SIZE = 48

export function DragonCursor({ mouseX, mouseY, visible }: DragonCursorProps) {
  const x = useTransform(mouseX, (value) => value - SIZE / 2)
  const y = useTransform(mouseY, (value) => value - SIZE / 2)

  return (
    <motion.div
      style={{ position: 'absolute', left: 0, top: 0, x, y, pointerEvents: 'none' }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.15 }}
    >
      <DragonSvgPlaceholder />
    </motion.div>
  )
}
```

- [ ] **Step 3: Manual verification**

Verified together with Task 7 (needs a container to render inside).

- [ ] **Step 4: Commit**

```bash
git add src/components/dragon-cursor/DragonSvgPlaceholder.tsx src/components/dragon-cursor/DragonCursor.tsx
git commit -m "feat: add placeholder dragon cursor graphic"
```

---

### Task 7: `DragonCursorText` — full integration

**Files:**
- Create: `src/components/dragon-cursor/DragonCursorText.tsx`

**Interfaces:**
- Consumes: `computeCharacterLayout`/`PositionedChar` (Task 4), `usePointerRepulsion` (Task 5), `falloff` (Task 3), `DragonCursor` (Task 6).
- Produces: `<DragonCursorText text={string} />` — consumed by Task 8's `AboutSection`.

- [ ] **Step 1: Write `DragonCursorText.tsx`**

```tsx
// src/components/dragon-cursor/DragonCursorText.tsx
import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { computeCharacterLayout, type PositionedChar } from './characterLayout'
import { usePointerRepulsion } from './usePointerRepulsion'
import { falloff } from './falloff'
import { DragonCursor } from './DragonCursor'

const FONT = '400 18px system-ui'
const LINE_HEIGHT = 28
const RADIUS = 80
const STRENGTH = 24
const SPRING = { stiffness: 300, damping: 20 }

interface DragonCursorTextProps {
  text: string
}

export function DragonCursorText({ text }: DragonCursorTextProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [chars, setChars] = useState<PositionedChar[]>([])
  const { mouseX, mouseY, active } = usePointerRepulsion(containerRef)

  const reduceMotion = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )

  useEffect(() => {
    if (reduceMotion) return
    const node = containerRef.current
    if (!node) return

    const recompute = () => {
      setChars(computeCharacterLayout(text, FONT, node.clientWidth, LINE_HEIGHT))
    }
    recompute()

    let timeout: ReturnType<typeof setTimeout>
    const observer = new ResizeObserver(() => {
      clearTimeout(timeout)
      timeout = setTimeout(recompute, 150)
    })
    observer.observe(node)
    return () => {
      clearTimeout(timeout)
      observer.disconnect()
    }
  }, [text, reduceMotion])

  const showDecorative = active && !reduceMotion

  return (
    <div
      ref={containerRef}
      className="relative"
      style={{ cursor: showDecorative ? 'none' : 'auto' }}
    >
      <p
        className="text-base leading-6"
        style={{ opacity: showDecorative ? 0 : 1, transition: 'opacity 0.2s' }}
      >
        {text}
      </p>

      {!reduceMotion && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{ opacity: showDecorative ? 1 : 0, transition: 'opacity 0.2s' }}
        >
          {chars.map((char, index) => (
            <Character key={index} char={char} mouseX={mouseX} mouseY={mouseY} />
          ))}
          <DragonCursor mouseX={mouseX} mouseY={mouseY} visible={showDecorative} />
        </div>
      )}
    </div>
  )
}

function Character({
  char,
  mouseX,
  mouseY,
}: {
  char: PositionedChar
  mouseX: MotionValue<number>
  mouseY: MotionValue<number>
}) {
  const rawOffsetX = useTransform([mouseX, mouseY], (latest) => {
    const [mx, my] = latest as [number, number]
    const dx = char.x - mx
    const dy = char.y - my
    const distance = Math.hypot(dx, dy)
    if (distance === 0) return 0
    return (dx / distance) * falloff(distance, { radius: RADIUS, strength: STRENGTH })
  })
  const rawOffsetY = useTransform([mouseX, mouseY], (latest) => {
    const [mx, my] = latest as [number, number]
    const dx = char.x - mx
    const dy = char.y - my
    const distance = Math.hypot(dx, dy)
    if (distance === 0) return 0
    return (dy / distance) * falloff(distance, { radius: RADIUS, strength: STRENGTH })
  })

  const springX = useSpring(rawOffsetX, SPRING)
  const springY = useSpring(rawOffsetY, SPRING)
  const x = useTransform(springX, (value) => char.x + value)
  const y = useTransform(springY, (value) => char.y + value)

  return (
    <motion.span style={{ position: 'absolute', left: 0, top: 0, x, y }}>
      {char.char}
    </motion.span>
  )
}
```

- [ ] **Step 2: Temporary manual test harness**

Temporarily replace `src/App.tsx` contents with:

```tsx
import { DragonCursorText } from './components/dragon-cursor/DragonCursorText'

const SAMPLE =
  'I build interfaces that move the way good writing reads: with rhythm, restraint, and a reason for every beat.'

export default function App() {
  return (
    <main className="min-h-screen bg-[var(--color-bg)] text-[var(--color-fg)] flex items-center justify-center">
      <div className="max-w-xl px-6">
        <DragonCursorText text={SAMPLE} />
      </div>
    </main>
  )
}
```

- [ ] **Step 3: Manual browser verification**

Run: `bun run dev`, open the local URL.

Confirm all of the following:
- Plain readable text on load, normal system cursor, no dragon visible.
- Moving the mouse into the text block: system cursor disappears, the placeholder dragon shape appears and tracks the pointer, nearby characters shift away from the pointer and the effect fades out toward the edges.
- Moving the mouse out of the text block: text crossfades back to normal, dragon disappears, system cursor returns, characters ease back to their resting position (not an instant snap).
- Selecting the text with a mouse drag still works (the decorative layer must not block selection).
- In OS accessibility settings, enable "reduce motion" (Windows: Settings → Accessibility → Visual effects → Animation effects off), reload the page, confirm the dragon/repel effect never activates and the paragraph is always plain, normal text.
- Using browser dev tools' device toolbar to simulate a touch device (coarse pointer), confirm the effect never activates there either.

- [ ] **Step 4: Revert the temporary harness**

Task 8 replaces `App.tsx` with the real integration — no separate revert commit needed, Task 8's Step 1 overwrites it.

- [ ] **Step 5: Commit**

```bash
git add src/components/dragon-cursor/DragonCursorText.tsx
git commit -m "feat: integrate dragon cursor repel effect with accessible text layer"
```

---

### Task 8: Wire into the About section

**Files:**
- Create: `src/components/AboutSection.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `DragonCursorText` (Task 7).
- Produces: the final page composition for this plan.

- [ ] **Step 1: Write `AboutSection.tsx`**

```tsx
// src/components/AboutSection.tsx
import { DragonCursorText } from './dragon-cursor/DragonCursorText'

const ABOUT_TEXT =
  'I build interfaces that move the way good writing reads: with rhythm, restraint, and a reason for every beat. This section is where that shows up first.'

export function AboutSection() {
  return (
    <section className="mx-auto max-w-2xl px-6 py-24">
      <h2 className="text-3xl font-semibold mb-6">About</h2>
      <DragonCursorText text={ABOUT_TEXT} />
    </section>
  )
}
```

- [ ] **Step 2: Replace `src/App.tsx` with the real composition**

```tsx
// src/App.tsx
import { AboutSection } from './components/AboutSection'

export default function App() {
  return (
    <main className="min-h-screen bg-[var(--color-bg)] text-[var(--color-fg)]">
      <AboutSection />
    </main>
  )
}
```

- [ ] **Step 3: Full verification pass**

Run: `bun run typecheck` — expect no errors.
Run: `bun run test` — expect the 4 `falloff` tests passing.
Run: `bun run build` — expect a clean production build.
Run: `bun run dev` — repeat every check from Task 7 Step 3 against the real `AboutSection`, in the actual page context (not the temporary harness).

- [ ] **Step 4: Commit**

```bash
git add src/components/AboutSection.tsx src/App.tsx
git commit -m "feat: wire dragon cursor text effect into the About section"
```
