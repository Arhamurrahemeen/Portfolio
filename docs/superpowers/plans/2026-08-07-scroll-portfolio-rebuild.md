# Scroll Portfolio Rebuild Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the portfolio's motion/interaction layer to match `design_handoff_scroll_portfolio/README.md` — pinned sections, a scroll-jacked project rail, a sitewide custom cursor, a hitbox click effect, magnetic buttons, and a new "Off the clock" section — while retiring the dragon cursor and ScrollCar.

**Architecture:** Framer Motion's `useScroll`/`useTransform`/`useSpring` + `position: sticky` for all scroll mechanics (pins, rail, parallax, counters) — motion values update outside React's render cycle, so no hand-rolled `requestAnimationFrame` loop is needed. Two new sitewide systems (cursor, hitbox) follow the codebase's existing `audio.ts` convention: one delegated listener, plain-module state, no per-callsite wiring.

**Tech Stack:** React 19, Vite, TypeScript, Tailwind CSS v4, Framer Motion 12. No new dependencies.

**Design doc:** `docs/superpowers/specs/2026-08-07-scroll-portfolio-rebuild-design.md` — read it for the full rationale behind every decision below.

## Global Constraints

- No new runtime dependencies — everything below uses React, Framer Motion, and Web Audio only.
- `prefers-reduced-motion: reduce` fully disables: parallax, cursor-follow, the hitbox steps(3) ring/particles, the custom cursor, and all entrance/idle keyframes. Content renders at rest immediately. Every new component needs an explicit reduced-motion branch — check `useReducedMotion()` before assuming a motion feature is safe to render.
- Single light theme site-wide. TwinLab is the one deliberately dark section, using fixed OKLCH values, not a `prefers-color-scheme` swap.
- `MOTION_ENERGY = 1` (hardcoded constant) multiplies parallax distance, magnetic-pull distance, car-tilt rotation, repel-text push strength, and hitbox particle count/spread. Not exposed as UI.
- Hero wordmark text is hardcoded `"THINK"`. Accent color reuses the existing `--color-accent-500` token — no new palette.
- The existing per-section note sound (`playNote`, `Nav.tsx`) is unchanged and kept. The new hitbox blip (`playHitbox`) is additive, not a replacement.
- `PROJECTS`, `EXPERIENCE`, `STATS` in `src/content/data.ts` are reused verbatim — do not edit their content.
- Colors/type/spacing/motion-timing values quoted in each task come directly from the design doc — implement them as given, not as a rough guide.

---

## Task 1: Motion constant + pin-progress helper

**Files:**
- Modify: `src/lib/motion.ts`
- Create: `src/lib/pinProgress.ts`
- Test: `src/lib/pinProgress.test.ts`

**Interfaces:**
- Produces: `MOTION_ENERGY: number` (exported from `src/lib/motion.ts`).
- Produces: `pinProgress(outerTop: number, outerHeight: number, viewportHeight: number): number` (exported from `src/lib/pinProgress.ts`), returns a value clamped to `[0, 1]`.

- [ ] **Step 1: Add `MOTION_ENERGY` to `lib/motion.ts`**

Append to `src/lib/motion.ts`:

```ts
// Multiplies parallax distance, magnetic-pull distance, car-tilt rotation,
// repel-text push strength, and hitbox particle count/spread. One hardcoded
// knob (not exposed as UI) — see design doc §2/§6.
export const MOTION_ENERGY = 1
```

- [ ] **Step 2: Write the failing test for `pinProgress`**

Create `src/lib/pinProgress.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { pinProgress } from './pinProgress'

describe('pinProgress', () => {
  it('is 0 before the pin starts', () => {
    expect(pinProgress(100, 2200, 1000)).toBe(0)
  })

  it('is 0 exactly at the pin start', () => {
    expect(pinProgress(0, 2200, 1000)).toBe(0)
  })

  it('is a proportional value mid-scroll', () => {
    // budget = 2200 - 1000 = 1200; outerTop = -600 -> 600 / 1200 = 0.5
    expect(pinProgress(-600, 2200, 1000)).toBe(0.5)
  })

  it('is 1 at the end of the pin budget', () => {
    expect(pinProgress(-1200, 2200, 1000)).toBe(1)
  })

  it('clamps past the end of the budget', () => {
    expect(pinProgress(-5000, 2200, 1000)).toBe(1)
  })

  it('returns 1 when the section is not taller than the viewport', () => {
    expect(pinProgress(-50, 900, 1000)).toBe(1)
  })
})
```

- [ ] **Step 3: Run the test to verify it fails**

Run: `npm test -- pinProgress`
Expected: FAIL — `pinProgress.ts` doesn't exist yet.

- [ ] **Step 4: Implement `pinProgress`**

Create `src/lib/pinProgress.ts`:

```ts
/**
 * Progress (0..1) through a pinned section's scroll budget.
 *
 * outerTop: the pinned wrapper's getBoundingClientRect().top (negative once
 * scrolled past its start). outerHeight/viewportHeight: the wrapper's total
 * height and the viewport height — the scrollable "budget" is their
 * difference. A section no taller than the viewport has no budget to scroll
 * through, so it reports fully progressed rather than dividing by zero.
 */
export function pinProgress(outerTop: number, outerHeight: number, viewportHeight: number): number {
  const budget = outerHeight - viewportHeight
  if (budget <= 0) return 1
  return Math.min(1, Math.max(0, -outerTop / budget))
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npm test -- pinProgress`
Expected: PASS, 6 tests.

- [ ] **Step 6: Commit**

```bash
git add src/lib/motion.ts src/lib/pinProgress.ts src/lib/pinProgress.test.ts
git commit -m "feat: add motion-energy constant and pin-progress helper"
```

---

## Task 2: Shared pointer tracker

**Files:**
- Create: `src/lib/pointer.ts`

**Interfaces:**
- Consumes: nothing new (`motionValue`, `useMotionValue`, `useAnimationFrame` from `framer-motion`).
- Produces: `pointerX: MotionValue<number>`, `pointerY: MotionValue<number>` — raw viewport pointer position, module-level singletons. `initPointer(): void` — installs the single `pointermove` listener; safe to call multiple times. `useLerpedPointer(): { x: MotionValue<number>; y: MotionValue<number> }` — a trailing copy eased 20% of the remaining distance per animation frame.

No automated test: this module requires a real DOM (`window`, `requestAnimationFrame`) and the project's `vitest` config runs under `node`, consistent with every other DOM-touching module in the codebase (e.g. `ScrollCar`, `SoundToggle`) having no test file. Verified manually in Task 5.

- [ ] **Step 1: Create `pointer.ts`**

Create `src/lib/pointer.ts`:

```ts
import { motionValue, useAnimationFrame, useMotionValue, type MotionValue } from 'framer-motion'

// Module-level singletons: one pointermove listener for the whole page,
// shared by CustomCursor, RepelText, and the Cars tilt card — mirrors
// audio.ts's lazily-installed, single-listener style.
export const pointerX = motionValue(0)
export const pointerY = motionValue(0)

let installed = false

export function initPointer(): void {
  if (installed) return
  installed = true
  window.addEventListener('pointermove', (event) => {
    pointerX.set(event.clientX)
    pointerY.set(event.clientY)
  })
}

const LERP_FACTOR = 0.2

/**
 * A trailing copy of the raw pointer position, eased 20% of the remaining
 * distance per frame — the handoff's cursor-ring "lerps toward the real
 * pointer position at 0.2 easing per frame", not a physics spring.
 */
export function useLerpedPointer(): { x: MotionValue<number>; y: MotionValue<number> } {
  const x = useMotionValue(pointerX.get())
  const y = useMotionValue(pointerY.get())

  useAnimationFrame(() => {
    x.set(x.get() + (pointerX.get() - x.get()) * LERP_FACTOR)
    y.set(y.get() + (pointerY.get() - y.get()) * LERP_FACTOR)
  })

  return { x, y }
}
```

- [ ] **Step 2: Typecheck**

Run: `npm run typecheck`
Expected: no new errors (this file isn't imported anywhere yet, so it only needs to compile standalone).

- [ ] **Step 3: Commit**

```bash
git add src/lib/pointer.ts
git commit -m "feat: add shared pointer-position tracker"
```

---

## Task 3: Magnetic-button hook

**Files:**
- Create: `src/lib/magnetic.ts`

**Interfaces:**
- Consumes: `EASE` from `src/lib/motion.ts`.
- Produces: `useMagnetic(strengthX?: number, strengthY?: number): { ref: RefObject<HTMLAnchorElement | null>; animate: { x: number; y: number }; transition: { duration: number; ease?: readonly number[] }; onPointerMove: (event: PointerEvent<HTMLAnchorElement>) => void; onPointerLeave: () => void }`. Spread the last four fields onto a `motion.a`.

No automated test: this is a thin React-state hook with no pure logic worth isolating (the math is one line, exercised visually in Tasks 8/16). Consistent with the "no component tests" convention — only pure, DOM-free modules get `vitest` coverage here.

- [ ] **Step 1: Create `magnetic.ts`**

Create `src/lib/magnetic.ts`:

```ts
import { useRef, useState, type PointerEvent } from 'react'
import { EASE } from './motion'

const SPRING_BACK = { duration: 0.5, ease: EASE }
const INSTANT = { duration: 0 }

/**
 * Pulls an anchor toward the pointer while hovered, then eases back to rest
 * on pointer-leave. strengthX/strengthY scale how far it travels relative to
 * the pointer's offset from the element's center — the handoff's
 * translate(dx*0.25, dy*0.35).
 *
 * Plain useState, not a shared motion value: only ~5 elements on the whole
 * page use this (2 hero CTAs, 3 contact links), each reacting to its own
 * local pointermove — nothing like the sitewide per-frame cost that
 * pointer.ts's module-level motion values exist to avoid.
 */
export function useMagnetic(strengthX = 0.25, strengthY = 0.35) {
  const ref = useRef<HTMLAnchorElement>(null)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [transition, setTransition] = useState(INSTANT)

  const onPointerMove = (event: PointerEvent<HTMLAnchorElement>) => {
    const node = ref.current
    if (!node) return
    const rect = node.getBoundingClientRect()
    const dx = event.clientX - (rect.left + rect.width / 2)
    const dy = event.clientY - (rect.top + rect.height / 2)
    setTransition(INSTANT)
    setOffset({ x: dx * strengthX, y: dy * strengthY })
  }

  const onPointerLeave = () => {
    setTransition(SPRING_BACK)
    setOffset({ x: 0, y: 0 })
  }

  return { ref, animate: offset, transition, onPointerMove, onPointerLeave }
}
```

- [ ] **Step 2: Typecheck**

Run: `npm run typecheck`
Expected: no new errors.

- [ ] **Step 3: Commit**

```bash
git add src/lib/magnetic.ts
git commit -m "feat: add useMagnetic hook for magnetic-pull buttons"
```

---

## Task 4: Hitbox blip sound

**Files:**
- Modify: `src/lib/synth.ts`
- Modify: `src/lib/synth.test.ts`
- Modify: `src/lib/audio.ts`

**Interfaces:**
- Produces: `renderBlip(sampleRate: number, seconds?: number): Float32Array` (from `synth.ts`). `playHitbox(): void` (from `audio.ts`) — plays the rendered blip through a fresh gain node, same lazy-context rules as `playClick`.
- Modifies: `initAudio`'s delegated `pointerdown` listener to skip elements inside `[data-hitbox]`, so `HitboxLayer` (Task 6) owns calling `playHitbox()` for those without a double-sound from the existing generic click.

- [ ] **Step 1: Write the failing test for `renderBlip`**

Add to `src/lib/synth.test.ts` (below the existing `renderPluck` describe block):

```ts
import { renderBlip } from './synth'

describe('renderBlip', () => {
  const SAMPLE_RATE = 44100

  function peak(buffer: Float32Array, from: number, to: number): number {
    let max = 0
    for (let i = from; i < to; i++) max = Math.max(max, Math.abs(buffer[i]))
    return max
  }

  it('renders the requested duration', () => {
    expect(renderBlip(SAMPLE_RATE, 0.1).length).toBe(Math.floor(SAMPLE_RATE * 0.1))
  })

  it('stays within -1..1', () => {
    const buffer = renderBlip(SAMPLE_RATE, 0.1)
    for (let i = 0; i < buffer.length; i++) {
      expect(Math.abs(buffer[i])).toBeLessThanOrEqual(1)
    }
  })

  it('decays over its length', () => {
    const buffer = renderBlip(SAMPLE_RATE, 0.1)
    const tenth = Math.floor(buffer.length / 10)
    const first = peak(buffer, 0, tenth)
    const last = peak(buffer, buffer.length - tenth, buffer.length)
    expect(last).toBeLessThan(first)
  })
})
```

Update the existing `import { ... } from './synth'` at the top of the file to also import `renderBlip` (or keep the new `import` line above — either is fine, just don't end up with two import statements from the same module in the final file).

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- synth`
Expected: FAIL — `renderBlip` is not exported yet.

- [ ] **Step 3: Implement `renderBlip`**

Append to `src/lib/synth.ts`:

```ts
export const BLIP_SECONDS = 0.09
export const BLIP_START_FREQ = 880
export const BLIP_END_FREQ = 220

/**
 * The hitbox click "blip": a square wave swept from BLIP_START_FREQ down to
 * BLIP_END_FREQ, linearly faded out over the same window.
 *
 * Phase is accumulated per-sample (phase += freq / sampleRate) rather than
 * computed as sin(2*pi*freq(t)*t) — the latter is only correct for a
 * constant frequency; integrating the instantaneous frequency is what keeps
 * a swept tone's phase continuous instead of clicking at every sample.
 *
 * Bounded and decaying by construction: `wave` is always exactly -1 or 1,
 * and `envelope` falls linearly from 1 to 0, so their product never leaves
 * -1..1 and its peak strictly falls as `envelope` does.
 */
export function renderBlip(sampleRate: number, seconds: number = BLIP_SECONDS): Float32Array {
  const total = Math.floor(sampleRate * seconds)
  const out = new Float32Array(total)
  let phase = 0
  for (let i = 0; i < total; i++) {
    const progress = i / total
    const freq = BLIP_START_FREQ + (BLIP_END_FREQ - BLIP_START_FREQ) * progress
    phase += freq / sampleRate
    const wave = Math.sin(2 * Math.PI * phase) >= 0 ? 1 : -1
    const envelope = 1 - progress
    out[i] = wave * envelope
  }
  return out
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- synth`
Expected: PASS, all `renderPluck` tests plus the 3 new `renderBlip` tests.

- [ ] **Step 5: Add `playHitbox` to `audio.ts` and gate the generic click**

In `src/lib/audio.ts`, update the import line and add the new function. Change:

```ts
import { VOICING_MIDI, midiToFrequency, renderPluck } from './synth'
```

to:

```ts
import { VOICING_MIDI, midiToFrequency, renderBlip, renderPluck } from './synth'
```

Add a cache and gain constant near the top, alongside the existing `pluckCache`:

```ts
const HITBOX_GAIN = 0.3
let blipBuffer: AudioBuffer | undefined
```

Add `playHitbox`, right after `playClick`:

```ts
export function playHitbox(): void {
  if (muted) return
  const ctx = getContext()
  if (!ctx) return
  void ctx.resume()

  if (!blipBuffer) {
    const samples = renderBlip(ctx.sampleRate)
    blipBuffer = ctx.createBuffer(1, samples.length, ctx.sampleRate)
    blipBuffer.getChannelData(0).set(samples)
  }

  const source = ctx.createBufferSource()
  source.buffer = blipBuffer
  const gain = ctx.createGain()
  gain.gain.value = HITBOX_GAIN
  source.connect(gain).connect(ctx.destination)
  source.start()
}
```

Update `initAudio`'s delegated listener so hitbox elements don't also trigger the generic click (Task 6's `HitboxLayer` calls `playHitbox()` itself):

```ts
export function initAudio(): void {
  if (initialised) return
  initialised = true
  document.addEventListener('pointerdown', (event) => {
    const target = event.target as HTMLElement | null
    // HitboxLayer owns the sound for these — see playHitbox above. Without
    // this check every hitbox click would fire both the generic click and
    // the blip.
    if (target?.closest('[data-hitbox]')) return
    if (target?.closest('a, button')) playClick()
  })
}
```

- [ ] **Step 6: Run the full test suite**

Run: `npm test`
Expected: PASS, no regressions in `audio.test.ts` (it doesn't exercise `initAudio`'s listener directly, only mute state, so this change is untested by it — that's consistent with `playClick`/`playNote` also having no direct test).

- [ ] **Step 7: Commit**

```bash
git add src/lib/synth.ts src/lib/synth.test.ts src/lib/audio.ts
git commit -m "feat: add the hitbox click blip sound"
```

---

## Task 5: Custom cursor

**Files:**
- Create: `src/components/CustomCursor.tsx`
- Modify: `src/App.tsx`
- Delete: `src/components/ScrollCar.tsx`

**Interfaces:**
- Consumes: `useLerpedPointer` from `src/lib/pointer.ts`.
- Produces: `<CustomCursor />` — a mount-once component, renders `null` on coarse pointers or reduced motion.

No automated test (DOM-only component, per convention). Verified manually in Step 4.

- [ ] **Step 1: Create `CustomCursor.tsx`**

Create `src/components/CustomCursor.tsx`:

```tsx
import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useLerpedPointer } from '../lib/pointer'

const HITBOX_SCALE = 2.4
// Selector for the About paragraph's repel-text, added in Task 9 — this
// attribute doesn't exist until then, so the 1.7x branch below is a
// harmless no-op until RepelText ships.
const REPEL_TEXT_SELECTOR = '[data-repel-text]'
const REPEL_SCALE = 1.7

export function CustomCursor() {
  const reduceMotion = useReducedMotion() ?? false
  const [enabled, setEnabled] = useState(false)
  const [scale, setScale] = useState(1)
  const { x, y } = useLerpedPointer()

  useEffect(() => {
    if (reduceMotion) return
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    setEnabled(fine.matches)
    const handleChange = () => setEnabled(fine.matches)
    fine.addEventListener('change', handleChange)
    return () => fine.removeEventListener('change', handleChange)
  }, [reduceMotion])

  useEffect(() => {
    if (!enabled) return
    document.body.classList.add('cursor-none')

    const handleOver = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null
      if (target?.closest(REPEL_TEXT_SELECTOR)) setScale(REPEL_SCALE)
      else if (target?.closest('[data-hitbox], a, button')) setScale(HITBOX_SCALE)
      else setScale(1)
    }
    document.addEventListener('pointerover', handleOver)
    return () => {
      document.body.classList.remove('cursor-none')
      document.removeEventListener('pointerover', handleOver)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <motion.div
      aria-hidden="true"
      className="fixed left-0 top-0 z-[200] pointer-events-none"
      style={{ x, y, translateX: '-50%', translateY: '-50%' }}
    >
      <motion.div
        className="rounded-full border border-[var(--color-fg)]"
        style={{ width: 22, height: 22 }}
        animate={{ scale }}
        transition={{ duration: 0.15 }}
      />
      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 block h-2 w-px bg-[var(--color-fg)]" />
      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 block h-px w-2 bg-[var(--color-fg)]" />
    </motion.div>
  )
}
```

- [ ] **Step 2: Delete `ScrollCar.tsx`**

```bash
git rm src/components/ScrollCar.tsx
```

- [ ] **Step 3: Mount `CustomCursor`, drop `ScrollCar`, and initialize the pointer tracker in `App.tsx`**

Replace the full contents of `src/App.tsx`:

```tsx
import { useEffect } from 'react'
import { Nav } from './components/Nav'
import { HeroSection } from './components/hero/HeroSection'
import { AboutSection } from './components/AboutSection'
import { TwinLabSection } from './components/TwinLabSection'
import { ProjectsSection } from './components/ProjectsSection'
import { ExperienceSection } from './components/ExperienceSection'
import { SkillsSection } from './components/SkillsSection'
import { Footer } from './components/Footer'
import { CustomCursor } from './components/CustomCursor'
import { initAudio } from './lib/audio'
import { initPointer } from './lib/pointer'

export default function App() {
  useEffect(() => {
    initAudio()
    initPointer()
  }, [])

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-fg)]">
      <Nav />
      <main>
        <HeroSection />
        <AboutSection />
        <TwinLabSection />
        <ProjectsSection />
        <ExperienceSection />
        <SkillsSection />
      </main>
      <Footer />
      <CustomCursor />
    </div>
  )
}
```

(`OffTheClockSection` and `HitboxLayer` are added to this file in Tasks 6 and 15 — this step only removes `ScrollCar` and adds `CustomCursor`, so the imports above are the full set for right now.)

- [ ] **Step 4: Manual verification**

Run: `npm run dev`, open the printed local URL in a browser with a mouse.
Expected: the native cursor is replaced by a 22px ring + crosshair that trails the real pointer. Hovering any link scales the ring to 2.4x. No console errors. Toggle OS-level "reduce motion" (or use browser devtools' emulated `prefers-reduced-motion: reduce`) and confirm the native cursor returns.

- [ ] **Step 5: Commit**

```bash
git add src/components/CustomCursor.tsx src/App.tsx
git commit -m "feat: add the sitewide custom cursor, retire ScrollCar"
```

---

## Task 6: Hitbox effect

**Files:**
- Create: `src/components/HitboxLayer.tsx`
- Modify: `src/index.css`
- Modify: `src/components/Nav.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `playHitbox` from `src/lib/audio.ts`, `MOTION_ENERGY` from `src/lib/motion.ts`.
- Produces: `<HitboxLayer />` — mount-once, portals a hover ring and click-particle bursts to `document.body` for any `[data-hitbox]` element.
- Contract: any element that should get the hitbox hover-ring, click-burst, and blip sound gets a bare `data-hitbox` attribute — no wrapper, no other wiring.

No automated test (DOM/portal component). Verified manually in Step 4.

- [ ] **Step 1: Add the particle-burst keyframes**

Add to `src/index.css`, after the existing `@media (prefers-reduced-motion: no-preference)` block:

```css
@keyframes hitbox-burst {
  from {
    transform: translate(0, 0) scale(1);
    opacity: 1;
  }
  to {
    transform: translate(var(--burst-x), var(--burst-y)) scale(0);
    opacity: 0;
  }
}
```

- [ ] **Step 2: Create `HitboxLayer.tsx`**

Create `src/components/HitboxLayer.tsx`:

```tsx
import { useEffect, useState, type CSSProperties } from 'react'
import { useReducedMotion } from 'framer-motion'
import { createPortal } from 'react-dom'
import { playHitbox } from '../lib/audio'
import { MOTION_ENERGY } from '../lib/motion'

interface Rect {
  left: number
  top: number
  width: number
  height: number
}

interface Particle {
  id: number
  angle: number
  distance: number
  color: string
}

interface Burst {
  id: number
  x: number
  y: number
  particles: Particle[]
}

let nextId = 0

export function HitboxLayer() {
  const reduceMotion = useReducedMotion() ?? false
  const [ring, setRing] = useState<Rect | null>(null)
  const [bursts, setBursts] = useState<Burst[]>([])

  useEffect(() => {
    if (reduceMotion) return

    const handleOver = (event: PointerEvent) => {
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-hitbox]')
      if (!target) {
        setRing(null)
        return
      }
      const rect = target.getBoundingClientRect()
      setRing({ left: rect.left, top: rect.top, width: rect.width, height: rect.height })
    }

    const handleDown = (event: PointerEvent) => {
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-hitbox]')
      if (!target) return
      playHitbox()

      const count = Math.round((5 + Math.random() * 7) * MOTION_ENERGY)
      const particles: Particle[] = Array.from({ length: count }, () => ({
        id: nextId++,
        angle: Math.random() * Math.PI * 2,
        distance: (12 + Math.random() * 16) * MOTION_ENERGY,
        color: Math.random() > 0.5 ? 'var(--color-accent-500)' : 'var(--color-fg)',
      }))
      const burstId = nextId++
      setBursts((prev) => [...prev, { id: burstId, x: event.clientX, y: event.clientY, particles }])
      setTimeout(() => {
        setBursts((prev) => prev.filter((burst) => burst.id !== burstId))
      }, 500)
    }

    document.addEventListener('pointerover', handleOver)
    document.addEventListener('pointerdown', handleDown)
    return () => {
      document.removeEventListener('pointerover', handleOver)
      document.removeEventListener('pointerdown', handleDown)
    }
  }, [reduceMotion])

  if (reduceMotion) return null

  return createPortal(
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[190]">
      {ring && (
        <div
          className="absolute rounded-[var(--radius-sm)] border-2 border-[var(--color-accent-500)] transition-[left,top,width,height] duration-150"
          style={{
            left: ring.left - 4,
            top: ring.top - 4,
            width: ring.width + 8,
            height: ring.height + 8,
            transitionTimingFunction: 'steps(3)',
          }}
        />
      )}
      {bursts.map((burst) => (
        <div key={burst.id} style={{ position: 'absolute', left: burst.x, top: burst.y }}>
          {burst.particles.map((particle) => (
            <span
              key={particle.id}
              className="absolute h-[5px] w-[5px] animate-[hitbox-burst_0.5s_ease-out_forwards]"
              style={
                {
                  backgroundColor: particle.color,
                  '--burst-x': `${Math.cos(particle.angle) * particle.distance}px`,
                  '--burst-y': `${Math.sin(particle.angle) * particle.distance}px`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      ))}
    </div>,
    document.body,
  )
}
```

- [ ] **Step 3: Wire `data-hitbox` onto the nav links and mount `HitboxLayer`**

In `src/components/Nav.tsx`, add `data-hitbox` to the link's props (inside the `<a>` in the `SECTIONS.map` block):

```tsx
<a
  href={`#${section.id}`}
  data-hitbox
  aria-current={active === section.id ? 'true' : undefined}
  className={...}
>
```

In `src/App.tsx`, add the import and mount it next to `CustomCursor`:

```tsx
import { HitboxLayer } from './components/HitboxLayer'
```

```tsx
      <Footer />
      <CustomCursor />
      <HitboxLayer />
    </div>
  )
}
```

- [ ] **Step 4: Manual verification**

Run: `npm run dev`. Hover a nav link: a blocky ring should pop in around it with a quantized (steps), not smooth, transition. Click it: 5–12 small squares should burst outward and fade over half a second, and a descending square-wave blip should play (unmute sound via the nav's sound toggle first if needed). Confirm the existing per-section note still plays when scrolling between sections (unrelated to this change, but a regression here would mean Task 4's `initAudio` edit broke something). Confirm nothing renders under emulated `prefers-reduced-motion: reduce`.

- [ ] **Step 5: Commit**

```bash
git add src/index.css src/components/HitboxLayer.tsx src/components/Nav.tsx src/App.tsx
git commit -m "feat: add the sitewide hitbox hover/click effect"
```

---

## Task 7: Fonts and dark-mode removal

**Files:**
- Modify: `index.html`
- Modify: `src/index.css`

**Interfaces:** none (styling only).

- [ ] **Step 1: Add the Google Fonts links**

In `index.html`, inside `<head>`, after the `viewport` meta tag:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Inter:wght@400;500;600&display=swap"
  rel="stylesheet"
/>
```

- [ ] **Step 2: Add font tokens and drop the dark-mode media query**

In `src/index.css`, add two tokens inside the `@theme` block (after the existing `--shadow-md` line):

```css
  --font-display: 'Bricolage Grotesque', system-ui, sans-serif;
  --font-body: 'Inter', system-ui, sans-serif;
```

Replace the `body` rule:

```css
body {
  margin: 0;
  background: var(--color-bg);
  color: var(--color-fg);
  font-family: var(--font-body);
}

@layer base {
  h1,
  h2,
  h3 {
    font-family: var(--font-display);
  }
}
```

Delete the entire `@media (prefers-color-scheme: dark) { :root { ... } }` block — the site is single-theme now except TwinLab (Task 11), which uses fixed values instead.

- [ ] **Step 3: Manual verification**

Run: `npm run dev`. Confirm headings render in Bricolage Grotesque and body text in Inter (check the browser devtools computed font-family, or just that the look changes from the system font). Switch the OS to dark mode and confirm the site no longer changes appearance.

- [ ] **Step 4: Commit**

```bash
git add index.html src/index.css
git commit -m "feat: load Bricolage Grotesque/Inter, drop system dark mode"
```

---

## Task 8: Hero section rebuild

**Files:**
- Modify: `src/components/hero/HeroSection.tsx`
- Modify: `src/index.css`
- Delete: `src/components/hero/NetworkGraphic.tsx`

**Interfaces:**
- Consumes: `useMagnetic` (Task 3), `MOTION_ENERGY` (Task 1), existing `DURATION`/`EASE`/`PHRASE_DELAY`/`PHRASE_STAGGER`/`fadeUp`/`staggerPhrase` from `lib/motion.ts`.
- Requires `src/assets/hero-processor.png` to already exist (it does — confirmed present in the repo).

- [ ] **Step 1: Add the scroll-cue keyframes**

Add to `src/index.css`, after the `hitbox-burst` keyframes added in Task 6:

```css
@keyframes scroll-tick {
  0% {
    transform: translateY(0);
    opacity: 1;
  }
  100% {
    transform: translateY(14px);
    opacity: 0;
  }
}
```

- [ ] **Step 2: Rewrite `HeroSection.tsx`**

Replace the full contents of `src/components/hero/HeroSection.tsx`:

```tsx
import type { ReactNode } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import {
  DURATION,
  EASE,
  MOTION_ENERGY,
  PHRASE_DELAY,
  PHRASE_STAGGER,
  fadeUp,
  staggerPhrase,
} from '../../lib/motion'
import { useMagnetic } from '../../lib/magnetic'
import heroProcessor from '../../assets/hero-processor.png'

const HEADLINE_INDEX = 1
const GRAPHIC_START_DELAY = PHRASE_DELAY + HEADLINE_INDEX * PHRASE_STAGGER + DURATION.slow + 0.05
const HERO_WORD = 'THINK'

export function HeroSection() {
  const reduceMotion = useReducedMotion() ?? false
  const { scrollY } = useScroll()
  const wordmarkY = useTransform(scrollY, (value) => value * 0.18 * MOTION_ENERGY)
  const imageY = useTransform(scrollY, (value) => value * -0.08 * MOTION_ENERGY)

  return (
    <section id="hero" className="relative min-h-screen flex items-center overflow-hidden">
      {!reduceMotion && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-[var(--font-display)] font-extrabold leading-none text-[min(30vw,340px)] text-[oklch(90%_0.005_260_/_0.55)] select-none"
          style={{ y: wordmarkY }}
        >
          {HERO_WORD}
        </motion.span>
      )}

      <div className="relative w-full mx-auto max-w-5xl px-6 py-24 grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-12 items-center">
        <motion.div variants={staggerPhrase} initial="hidden" animate="visible">
          <motion.p variants={fadeUp} className="text-sm tracking-wide text-[var(--color-fg-muted)] mb-4">
            Founder, OmniteX
          </motion.p>
          <motion.h1
            variants={fadeUp}
            transition={{ duration: DURATION.slow, ease: EASE }}
            className="text-4xl sm:text-5xl lg:text-6xl font-semibold leading-tight mb-6"
          >
            I build the intelligence behind machines that think.
          </motion.h1>
          <motion.p variants={fadeUp} className="text-lg text-[var(--color-fg-muted)] mb-8 max-w-xl">
            Right now, that's TwinLab — industrial digital twins for factories that can't afford downtime.
          </motion.p>
          <motion.div variants={fadeUp} className="flex flex-wrap gap-4">
            <HeroCTA href="#twinlab" filled>
              View TwinLab
            </HeroCTA>
            <HeroCTA href="#projects">See my work</HeroCTA>
          </motion.div>
        </motion.div>

        <motion.div
          className="w-2/3 max-w-[280px] mx-auto lg:w-full lg:max-w-none"
          style={reduceMotion ? undefined : { y: imageY }}
        >
          <img src={heroProcessor} alt="" className="w-full h-auto" />
        </motion.div>
      </div>

      <ScrollCue reduceMotion={reduceMotion} />
    </section>
  )
}

function HeroCTA({ href, filled = false, children }: { href: string; filled?: boolean; children: ReactNode }) {
  const magnetic = useMagnetic()
  return (
    <motion.a
      ref={magnetic.ref}
      href={href}
      data-hitbox
      animate={magnetic.animate}
      transition={magnetic.transition}
      onPointerMove={magnetic.onPointerMove}
      onPointerLeave={magnetic.onPointerLeave}
      whileTap={{ scale: 0.96 }}
      className={
        filled
          ? 'px-6 py-3 rounded-[var(--radius-md)] bg-[var(--color-primary-500)] text-white font-medium focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2'
          : 'px-6 py-3 rounded-[var(--radius-md)] border border-[var(--color-border)] font-medium focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2'
      }
    >
      {children}
    </motion.a>
  )
}

function ScrollCue({ reduceMotion }: { reduceMotion: boolean }) {
  return (
    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
      <span className="text-[10px] uppercase tracking-[0.12em] text-[var(--color-fg-muted)]">Scroll</span>
      <span className="relative h-[22px] w-px bg-[var(--color-border)]">
        {!reduceMotion && (
          <span className="absolute left-1/2 -translate-x-1/2 h-2 w-px bg-[var(--color-fg-muted)] motion-safe:animate-[scroll-tick_1.8s_ease-in-out_infinite]" />
        )}
      </span>
    </div>
  )
}
```

- [ ] **Step 3: Delete the now-unused `NetworkGraphic`**

```bash
git rm src/components/hero/NetworkGraphic.tsx
```

- [ ] **Step 4: Typecheck**

Run: `npm run typecheck`
Expected: no errors. If `NetworkGraphic` is still imported anywhere, this will fail and point at the leftover import.

- [ ] **Step 5: Manual verification**

Run: `npm run dev`. Confirm: the giant faint "THINK" wordmark sits behind the hero content and shifts down as you scroll; the headline reveals word-by-word on load; both CTAs pull toward the cursor on hover and spring back on leave; the CTAs also show the hitbox ring/particles from Task 6; the processor photo appears in the right column and parallaxes the opposite direction from the wordmark; the scroll cue ticks at the bottom. Confirm all of the above is static (no motion, no wordmark parallax, cue not animating) under reduced motion.

- [ ] **Step 6: Commit**

```bash
git add src/components/hero/HeroSection.tsx src/index.css
git commit -m "feat: rebuild hero with parallax wordmark and magnetic CTAs"
```

---

## Task 9: Extract repel-text from the dragon cursor

**Files:**
- Create: `src/components/repel-text/RepelText.tsx`
- Move: `src/components/dragon-cursor/characterLayout.ts` → `src/components/repel-text/characterLayout.ts`
- Move: `src/components/dragon-cursor/falloff.ts` → `src/components/repel-text/falloff.ts`
- Move: `src/components/dragon-cursor/falloff.test.ts` → `src/components/repel-text/falloff.test.ts`

**Interfaces:**
- Produces: `<RepelText text={string} className?={string} />` — renders `text` as a plain paragraph (always, for layout/accessibility/SEO) plus, on fine-pointer/no-reduced-motion devices, a per-character twin that pushes away from the live pointer within 64px and springs back on pointer-leave. Adds `data-repel-text` to its container (consumed by `CustomCursor`, Task 5).
- Consumes: `pointerX`, `pointerY` from `src/lib/pointer.ts` (Task 2); `computeCharacterLayout`/`falloff` (moved, unchanged logic).

- [ ] **Step 1: Move the layout/falloff modules**

```bash
git mv src/components/dragon-cursor/characterLayout.ts src/components/repel-text/characterLayout.ts
git mv src/components/dragon-cursor/falloff.ts src/components/repel-text/falloff.ts
git mv src/components/dragon-cursor/falloff.test.ts src/components/repel-text/falloff.test.ts
```

Both moved files import only from each other/npm packages (no relative imports into the rest of `dragon-cursor/`), so their contents need no edits — verify with:

Run: `npm test -- falloff`
Expected: PASS, unchanged.

- [ ] **Step 2: Create `RepelText.tsx`**

Create `src/components/repel-text/RepelText.tsx`:

```tsx
import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { computeCharacterLayout, type PositionedChar } from './characterLayout'
import { falloff } from './falloff'
import { pointerX, pointerY } from '../../lib/pointer'

const RADIUS = 64
const STRENGTH = 24
const SPRING = { stiffness: 300, damping: 20 }

interface RepelTextProps {
  text: string
  className?: string
}

/**
 * Renders `text` twice: a plain paragraph for layout/accessibility, and an
 * absolutely-positioned per-character twin that pushes away from the real
 * cursor within RADIUS and springs back once the pointer leaves. Extracted
 * from the former dragon cursor's DragonCursorText — same layout/falloff
 * math, now driven by the live pointer instead of a scripted flight path.
 */
export function RepelText({ text, className = '' }: RepelTextProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const paragraphRef = useRef<HTMLParagraphElement>(null)
  const [chars, setChars] = useState<PositionedChar[]>([])
  const [hovering, setHovering] = useState(false)
  const reduceMotion = useReducedMotion() ?? false

  // Pointer position translated into the paragraph's own coordinate space,
  // matching where computeCharacterLayout places each character.
  const originX = useTransform(
    pointerX,
    (value) => value - (containerRef.current?.getBoundingClientRect().left ?? 0),
  )
  const originY = useTransform(
    pointerY,
    (value) => value - (containerRef.current?.getBoundingClientRect().top ?? 0),
  )

  useEffect(() => {
    if (reduceMotion) return
    const node = containerRef.current
    const paragraph = paragraphRef.current
    if (!node || !paragraph) return

    const recompute = () => {
      const style = window.getComputedStyle(paragraph)
      const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
      const lineHeight = parseFloat(style.lineHeight)
      setChars(computeCharacterLayout(text, font, node.clientWidth, lineHeight))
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

  if (reduceMotion) {
    return (
      <p data-repel-text className={className}>
        {text}
      </p>
    )
  }

  return (
    <div
      ref={containerRef}
      data-repel-text
      className={`relative ${className}`}
      onPointerEnter={() => setHovering(true)}
      onPointerLeave={() => setHovering(false)}
    >
      <p ref={paragraphRef} style={{ opacity: hovering ? 0 : 1, transition: 'opacity 0.2s' }}>
        {text}
      </p>
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{ opacity: hovering ? 1 : 0, transition: 'opacity 0.2s' }}
      >
        {chars.map((char, index) => (
          <Character key={index} char={char} originX={originX} originY={originY} active={hovering} />
        ))}
      </div>
    </div>
  )
}

function Character({
  char,
  originX,
  originY,
  active,
}: {
  char: PositionedChar
  originX: MotionValue<number>
  originY: MotionValue<number>
  active: boolean
}) {
  const rawOffset = useTransform([originX, originY], (latest) => {
    if (!active) return { x: 0, y: 0 }
    const [ox, oy] = latest as [number, number]
    const dx = char.x - ox
    const dy = char.y - oy
    const distance = Math.hypot(dx, dy)
    if (distance === 0) return { x: 0, y: 0 }
    const push = falloff(distance, { radius: RADIUS, strength: STRENGTH })
    return { x: (dx / distance) * push, y: (dy / distance) * push }
  })
  const rawOffsetX = useTransform(rawOffset, (offset) => offset.x)
  const rawOffsetY = useTransform(rawOffset, (offset) => offset.y)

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

- [ ] **Step 3: Typecheck**

Run: `npm run typecheck`
Expected: no errors from the new/moved files. (`dragon-cursor/` still has its other files at this point, deleted in Task 10 — they still reference the old `characterLayout`/`falloff` paths, which is fine since Task 10 deletes those referencing files in the same commit as it removes the last usages.)

- [ ] **Step 4: Commit**

```bash
git add src/components/repel-text/ src/components/dragon-cursor/
git commit -m "feat: extract repel-text from the dragon cursor, drive it by live pointer"
```

---

## Task 10: About section rebuild

**Files:**
- Modify: `src/components/AboutSection.tsx`
- Delete: `src/components/dragon-cursor/DragonBody.tsx`, `DragonCursor.tsx`, `DragonFilters.tsx`, `DragonScene.tsx`, `useDragonFlight.ts`, `flightPath.ts`, `flightPath.test.ts`, `usePointerPresence.ts`
- Delete: `src/components/dragon-cursor/` (now empty)

**Interfaces:**
- Consumes: `RepelText` (Task 9), `pinProgress` (Task 1), `STATS`/`Stat` from `content/data.ts` (unchanged).

- [ ] **Step 1: Delete the remaining dragon-cursor files**

```bash
git rm src/components/dragon-cursor/DragonBody.tsx
git rm src/components/dragon-cursor/DragonCursor.tsx
git rm src/components/dragon-cursor/DragonFilters.tsx
git rm src/components/dragon-cursor/DragonScene.tsx
git rm src/components/dragon-cursor/useDragonFlight.ts
git rm src/components/dragon-cursor/flightPath.ts
git rm src/components/dragon-cursor/flightPath.test.ts
git rm src/components/dragon-cursor/usePointerPresence.ts
```

The `dragon-cursor/` directory is now empty and git stops tracking it automatically.

- [ ] **Step 2: Rewrite `AboutSection.tsx`**

Replace the full contents of `src/components/AboutSection.tsx`:

```tsx
import { useRef, useState } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { RepelText } from './repel-text/RepelText'
import { STATS, type Stat } from '../content/data'

const ABOUT_TEXT =
  "My uncle used to turn circuit boards into things that actually did something. I was a kid, and I never got over it. That's why I chose Computer Systems Engineering instead of a pure software track — I didn't want to only write code, I wanted to give machines the ability to think. These days that means digital twins, AI hardware and robotics: the work that lives in the gap between the software and the thing it's actually controlling."

// Stats reveal between these two points in the pin's scroll progress.
const COUNT_START = 0.3
const COUNT_END = 0.85

export function AboutSection() {
  const outerRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion() ?? false
  const { scrollYProgress } = useScroll({ target: outerRef, offset: ['start start', 'end end'] })

  if (reduceMotion) {
    return (
      <section id="about" aria-labelledby="about-heading" className="scroll-mt-20 py-24">
        <div className="mx-auto max-w-5xl px-6">
          <h2 id="about-heading" className="text-3xl sm:text-4xl font-semibold mb-10">
            About
          </h2>
          <div className="max-w-2xl mb-16">
            <RepelText text={ABOUT_TEXT} />
          </div>
          <StatsRow allShown />
        </div>
      </section>
    )
  }

  return (
    <section id="about" aria-labelledby="about-heading" className="scroll-mt-20">
      <div ref={outerRef} className="relative h-[220vh]">
        <div className="sticky top-0 grid h-screen grid-cols-[120px_1fr] overflow-hidden bg-[var(--color-bg-subtle)] px-6">
          <PinRail progress={scrollYProgress} />
          <div className="flex flex-col justify-center max-w-2xl">
            <h2 id="about-heading" className="text-3xl sm:text-4xl font-semibold mb-10">
              About
            </h2>
            <RepelText text={ABOUT_TEXT} className="text-base leading-6 mb-16" />
            <StatsRow progress={scrollYProgress} />
          </div>
        </div>
      </div>
    </section>
  )
}

function PinRail({ progress }: { progress: MotionValue<number> }) {
  const fillHeight = useTransform(progress, (value) => `${value * 100}%`)
  const [percent, setPercent] = useState(0)
  useMotionValueEvent(progress, 'change', (value) => setPercent(Math.round(value * 100)))

  return (
    <div className="flex flex-col items-center justify-between py-12">
      <span className="text-xs uppercase tracking-[0.12em] text-[var(--color-fg-muted)] [writing-mode:vertical-rl]">
        About — Pinned
      </span>
      <div className="relative w-0.5 flex-1 bg-[var(--color-border)]">
        <motion.div
          className="absolute bottom-0 left-0 w-full bg-[var(--color-accent-500)]"
          style={{ height: fillHeight }}
        />
      </div>
      <span className="text-xs tabular-nums text-[var(--color-fg-muted)]">{percent}%</span>
    </div>
  )
}

function StatsRow({ progress, allShown = false }: { progress?: MotionValue<number>; allShown?: boolean }) {
  return (
    <dl className="flex flex-wrap gap-x-12 gap-y-8">
      {STATS.map((stat) => (
        <StatGauge key={stat.label} stat={stat} progress={progress} allShown={allShown} />
      ))}
    </dl>
  )
}

function StatGauge({
  stat,
  progress,
  allShown,
}: {
  stat: Stat
  progress?: MotionValue<number>
  allShown: boolean
}) {
  const numeric = Number.parseInt(stat.value, 10)
  // "1st" has no numeric value to count up through — it just reveals at the
  // same gate as the numeric stats instead of ticking through digits.
  const isNumeric = /^\d+$/.test(stat.value)
  const [display, setDisplay] = useState(allShown ? stat.value : isNumeric ? '0' : '')

  useMotionValueEvent(progress ?? { on: () => () => {} } as unknown as MotionValue<number>, 'change', (value) => {
    const gate = Math.min(1, Math.max(0, (value - COUNT_START) / (COUNT_END - COUNT_START)))
    if (!isNumeric) {
      setDisplay(gate > 0 ? stat.value : '')
      return
    }
    setDisplay(String(Math.round(numeric * gate)))
  })

  return (
    <div className="flex flex-col-reverse items-start gap-1">
      <dt className="text-xs uppercase tracking-wide text-[var(--color-fg-muted)]">{stat.label}</dt>
      <dd className="flex flex-col items-start gap-1 text-4xl font-semibold tabular-nums">
        {display}
        <span aria-hidden="true" className="h-px w-8 bg-[var(--color-border)]" />
      </dd>
    </div>
  )
}
```

`useMotionValueEvent` requires a real `MotionValue` even in the `allShown` (reduced-motion) branch — the inline no-op fallback above (`{ on: () => () => {} }`) satisfies its type without needing a second code path. If this reads awkwardly during review, an acceptable alternative is splitting `StatGauge` into two small components (`StaticStat`/`AnimatedStat`) — either is fine, this is a style call, not a correctness one.

- [ ] **Step 3: Typecheck**

Run: `npm run typecheck`
Expected: no errors, and no more references to any `dragon-cursor/*` path anywhere in `src/`.

- [ ] **Step 4: Run the full test suite**

Run: `npm test`
Expected: PASS. `falloff.test.ts` runs from its new location; no test referenced the deleted `flightPath.ts`/`flightPath.test.ts` pair outside itself.

- [ ] **Step 5: Manual verification**

Run: `npm run dev`, scroll to the About section. Expected: the section pins for roughly two viewport-heights of scroll; the left rail's progress bar fills bottom-to-top with a live percentage; hovering the paragraph pushes nearby characters away from the cursor (springing back on mouse-leave); the stat numbers count up starting around 30% through the pin and finish by about 85%. Confirm the plain, static version (no pin, no repel, all stats shown) renders correctly under reduced motion.

- [ ] **Step 6: Commit**

```bash
git add -A src/components/AboutSection.tsx src/components/dragon-cursor
git commit -m "feat: rebuild About as a pinned section, retire the dragon flight"
```

---

## Task 11: TwinLab dark styling

**Files:**
- Modify: `src/components/TwinLabSection.tsx`

**Interfaces:** none new — still exported as `TwinLabSection`, still mounted where it already is in `App.tsx`.

- [ ] **Step 1: Rewrite `TwinLabSection.tsx`**

Replace the full contents of `src/components/TwinLabSection.tsx`:

```tsx
import type { CSSProperties } from 'react'
import { motion } from 'framer-motion'
import { Section } from './Section'
import { fadeUp } from '../lib/motion'

const STACK = ['ESP32', 'MQTT', 'InfluxDB', 'FastAPI']

// TwinLab is the one deliberately inverted section (design doc §5.3) — fixed
// dark values via scoped custom properties, not the removed
// prefers-color-scheme swap, so it stays dark regardless of system theme.
// Scoping --color-fg-muted/--color-border here means Section's eyebrow and
// the stack pills below pick up the dark values automatically.
const DARK_SECTION_VARS = {
  background: 'oklch(14% 0.005 260)',
  color: 'oklch(98% 0.003 260)',
  '--color-fg-muted': 'oklch(68% 0.007 260)',
  '--color-border': 'oklch(32% 0.007 260)',
} as CSSProperties

export function TwinLabSection() {
  return (
    <div className="relative overflow-hidden" style={DARK_SECTION_VARS}>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -right-10 font-[var(--font-display)] text-[min(30vw,320px)] font-extrabold leading-none opacity-5 select-none"
      >
        TWIN
      </span>
      <Section id="twinlab" title="TwinLab" eyebrow="Flagship" className="relative">
        <motion.p
          variants={fadeUp}
          className="text-2xl sm:text-3xl font-medium leading-snug max-w-3xl mb-8 border-l-2 border-[var(--color-accent-500)] pl-6"
        >
          We put a sensor on your highest-cost asset and WhatsApp you before it
          fails or gets stolen — starting with generators.
        </motion.p>

        <motion.p variants={fadeUp} className="text-lg text-[var(--color-fg-muted)] max-w-2xl mb-8">
          Industrial IoT digital twins and predictive maintenance for operations
          that can't afford downtime. Two variants run on the same engine:
          TwinLab Pro for SME factories and asset-heavy operations, and TwinLab
          Edu for engineering universities.
        </motion.p>

        <motion.ul variants={fadeUp} className="flex flex-wrap gap-2 mb-8" aria-label="Technology stack">
          {STACK.map((item) => (
            <li
              key={item}
              className="px-3 py-1 text-sm rounded-[var(--radius-sm)] border border-[var(--color-border)] text-[var(--color-fg-muted)]"
            >
              {item}
            </li>
          ))}
        </motion.ul>

        <motion.p variants={fadeUp} className="text-sm text-[var(--color-fg-muted)]">
          Pilot sequence in progress.
        </motion.p>
      </Section>
    </div>
  )
}
```

- [ ] **Step 2: Typecheck**

Run: `npm run typecheck`
Expected: no errors.

- [ ] **Step 3: Manual verification**

Run: `npm run dev`, scroll to TwinLab. Expected: dark background, light text, a faint "TWIN" wordmark bleeding off the top-right corner, regardless of OS theme setting. The existing scroll-triggered fade+slide on the quote/body still fires once as the section enters view.

- [ ] **Step 4: Commit**

```bash
git add src/components/TwinLabSection.tsx
git commit -m "feat: make TwinLab a fixed dark section with a wordmark bleed"
```

---

## Task 12: Work section — pinned horizontal rail

**Files:**
- Modify: `src/components/ProjectsSection.tsx`

**Interfaces:** none new — still exported as `ProjectsSection`, mounted where it already is.

- [ ] **Step 1: Rewrite `ProjectsSection.tsx`**

Replace the full contents of `src/components/ProjectsSection.tsx`:

```tsx
import { useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { PROJECTS, type Project } from '../content/data'

export function ProjectsSection() {
  const outerRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion() ?? false
  const [scrollDistance, setScrollDistance] = useState(0)

  useLayoutEffect(() => {
    if (reduceMotion) return
    const track = trackRef.current
    if (!track) return
    const measure = () => setScrollDistance(Math.max(0, track.scrollWidth - window.innerWidth))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(track)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [reduceMotion])

  const { scrollYProgress } = useScroll({ target: outerRef, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, [0, 1], [0, -scrollDistance])

  if (reduceMotion) {
    return (
      <section id="projects" aria-labelledby="projects-heading" className="scroll-mt-20 py-24">
        <div className="mx-auto max-w-5xl px-6">
          <Heading />
          <div className="flex flex-wrap gap-6 mt-10">
            {PROJECTS.map((project) => (
              <ProjectCard key={project.name} project={project} />
            ))}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section id="projects" aria-labelledby="projects-heading" className="scroll-mt-20">
      <div ref={outerRef} style={{ height: `calc(100vh + ${scrollDistance}px)` }} className="relative">
        <div className="sticky top-0 h-screen overflow-hidden flex flex-col justify-center">
          <div className="px-6 mb-10">
            <Heading />
          </div>
          <motion.div ref={trackRef} style={{ x }} className="flex gap-6 px-6">
            {PROJECTS.map((project) => (
              <ProjectCard key={project.name} project={project} />
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  )
}

function Heading() {
  return (
    <>
      <p className="text-xs uppercase tracking-[0.12em] text-[var(--color-fg-muted)] mb-3">Selected projects</p>
      <h2 id="projects-heading" className="text-3xl sm:text-4xl font-semibold">
        Work
      </h2>
    </>
  )
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <div className="flex flex-col h-64 w-[340px] shrink-0 p-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg)]">
      <h3 className="text-lg font-semibold mb-2">{project.name}</h3>
      <p className="text-sm text-[var(--color-fg-muted)] mb-4 flex-1">{project.description}</p>
      <ul aria-label="Tech stack" className="flex flex-wrap gap-1.5 mb-4">
        {project.stack.map((item) => (
          <li key={item} className="text-xs text-[var(--color-fg-muted)]">
            {item}
          </li>
        ))}
      </ul>
      <span className="text-xs uppercase tracking-wide text-[var(--color-accent-text)]">{project.badge}</span>
    </div>
  )
}
```

- [ ] **Step 2: Typecheck**

Run: `npm run typecheck`
Expected: no errors.

- [ ] **Step 3: Manual verification**

Run: `npm run dev`, scroll to Work. Expected: the section pins and the 7 project cards translate horizontally as you keep scrolling, until the last card is fully visible, then the page continues scrolling normally into Experience. Resize the window and confirm the rail's total scroll distance adjusts (no dead scroll space, no cards cut off short). Under reduced motion, confirm the cards render as a plain wrapping grid with no pin.

- [ ] **Step 4: Commit**

```bash
git add src/components/ProjectsSection.tsx
git commit -m "feat: rebuild Work as a pinned horizontal scroll rail"
```

---

## Task 13: Experience/Skills touch-up

**Files:**
- Modify: `src/components/ExperienceSection.tsx`

**Interfaces:** none.

`SkillsSection.tsx` needs no code change — its existing `GRID_STAGGER` (80ms, from `lib/motion.ts`) already matches the handoff's per-column stagger exactly. This task only confirms that and makes Experience's one specified spacing change.

- [ ] **Step 1: Widen the Experience list**

In `src/components/ExperienceSection.tsx`, change the `<ol>`'s class from `max-w-3xl` to `max-w-[820px]`:

```tsx
<ol className="max-w-[820px]">
```

- [ ] **Step 2: Manual verification**

Run: `npm run dev`, scroll to Experience and Skills. Expected: Experience's list is slightly wider than before; Skills is visually unchanged from its current state (3 columns, staggered ~80ms apart, "Also" row joined by " · ").

- [ ] **Step 3: Commit**

```bash
git add src/components/ExperienceSection.tsx
git commit -m "style: widen the Experience list to match the handoff"
```

---

## Task 14: Register the "Off the clock" section

**Files:**
- Modify: `src/content/sections.ts`
- Modify: `src/lib/synth.ts`
- Modify: `src/lib/synth.test.ts` (no code change expected — this step is a verification, not an edit)

**Interfaces:**
- Modifies: `SECTIONS` (adds one entry). `VOICING_MIDI` grows from 7 to 8 entries so `synth.test.ts`'s existing "one note per section" invariant keeps holding.

- [ ] **Step 1: Add the `hobbies` section**

In `src/content/sections.ts`, insert a new entry between `skills` and `contact`:

```ts
export const SECTIONS = [
  { id: 'hero', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'twinlab', label: 'TwinLab' },
  { id: 'projects', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'hobbies', label: 'Off the clock' },
  { id: 'contact', label: 'Contact' },
] as const
```

- [ ] **Step 2: Extend the note voicing to match**

`synth.test.ts` already asserts `VOICING_MIDI.length === SECTIONS.length` and that the voicing ascends strictly — adding a section without adding a note breaks that test. In `src/lib/synth.ts`, extend the voicing by one note, continuing the Em add9 arpeggio up to G4:

```ts
// Em add9, open voicing, low to high: E2 B2 E3 G3 B3 E4 F#4 G4.
// One entry per SECTIONS entry, so scrolling the page top to bottom plays
// the voicing as an 8-note phrase.
export const VOICING_MIDI = [40, 47, 52, 55, 59, 64, 66, 67] as const
```

(This replaces the existing `VOICING_MIDI` line and its preceding comment — same array, one new element and an updated comment.)

- [ ] **Step 3: Run the full test suite**

Run: `npm test`
Expected: PASS — `sections.test.ts` is generic (unique ids, no empty labels, starts at hero) and passes unchanged; `synth.test.ts`'s voicing-length and strictly-ascending checks pass with 8 entries.

- [ ] **Step 4: Commit**

```bash
git add src/content/sections.ts src/lib/synth.ts
git commit -m "feat: register the Off the clock section and extend the note voicing"
```

---

## Task 15: Off the clock section

**Files:**
- Create: `src/components/OffTheClockSection.tsx`
- Modify: `src/index.css`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `pointerX`/`pointerY` (Task 2), `Section` (unchanged), `fadeUp` (unchanged), `src/assets/rx7-top.png` (already exists in the repo — previously used by the now-deleted `ScrollCar`).
- Produces: `<OffTheClockSection />`, mounted between Skills and Footer.

- [ ] **Step 1: Add the equalizer-bar keyframes**

Add to `src/index.css`, after the `scroll-tick` keyframes added in Task 8:

```css
@keyframes eq-bar {
  0%,
  100% {
    transform: scaleY(0.4);
  }
  50% {
    transform: scaleY(1);
  }
}
```

- [ ] **Step 2: Create `OffTheClockSection.tsx`**

Create `src/components/OffTheClockSection.tsx`:

```tsx
import { useRef, useState } from 'react'
import { motion, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { Section } from './Section'
import { fadeUp } from '../lib/motion'
import { pointerX, pointerY } from '../lib/pointer'
import rx7 from '../assets/rx7-top.png'

const ROTATIONS = ['-1.5deg', '1deg', '-0.5deg']
const GAMES = ['Red Dead Redemption 2', 'Counter-Strike 2', 'Minecraft']
const EQ_HEIGHTS = [12, 20, 28, 16, 24]

export function OffTheClockSection() {
  return (
    <Section id="hobbies" title="Also true about me" eyebrow="Off the clock">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <motion.div
          variants={fadeUp}
          style={{ rotate: ROTATIONS[0] }}
          className="p-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg)]"
        >
          <h3 className="font-semibold mb-1">Lead Guitarist</h3>
          <p className="text-sm text-[var(--color-fg-muted)] mb-6">Firaaq</p>
          <EqualizerBars />
        </motion.div>

        <motion.div variants={fadeUp} style={{ rotate: ROTATIONS[1] }}>
          <TiltCard />
        </motion.div>

        <motion.div
          variants={fadeUp}
          style={{ rotate: ROTATIONS[2] }}
          className="p-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg)]"
        >
          <h3 className="font-semibold mb-1">Since I was a kid</h3>
          <p className="text-sm text-[var(--color-fg-muted)] mb-4">Click one.</p>
          <div className="flex flex-wrap gap-2">
            {GAMES.map((game) => (
              <button
                key={game}
                type="button"
                data-hitbox
                className="px-3 py-1.5 text-xs rounded-[var(--radius-sm)] border border-[var(--color-border)] focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2"
              >
                {game}
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </Section>
  )
}

// Always running, not hover-gated — Tailwind's motion-safe variant handles
// the reduced-motion fallback by never attaching the animation, leaving the
// bars at their static inline heights instead of an empty card.
function EqualizerBars() {
  return (
    <div className="flex items-end gap-1 h-8" aria-hidden="true">
      {EQ_HEIGHTS.map((height, index) => (
        <span
          key={index}
          className="w-1.5 origin-bottom bg-[var(--color-accent-500)] motion-safe:animate-[eq-bar_1s_ease-in-out_infinite]"
          style={{ height, animationDelay: `${index * 0.12}s` }}
        />
      ))}
    </div>
  )
}

function TiltCard() {
  const ref = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion() ?? false
  const [hovering, setHovering] = useState(false)

  const rotateX = useTransform(pointerY, (value) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect || !hovering) return 0
    const relative = (value - (rect.top + rect.height / 2)) / (rect.height / 2)
    return relative * -8
  })
  const rotateY = useTransform(pointerX, (value) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect || !hovering) return 0
    const relative = (value - (rect.left + rect.width / 2)) / (rect.width / 2)
    return relative * 8
  })
  const springRotateX = useSpring(rotateX, { stiffness: 200, damping: 20 })
  const springRotateY = useSpring(rotateY, { stiffness: 200, damping: 20 })

  return (
    <motion.div
      ref={ref}
      onPointerEnter={() => setHovering(true)}
      onPointerLeave={() => setHovering(false)}
      style={
        reduceMotion
          ? undefined
          : { transformPerspective: 600, rotateX: springRotateX, rotateY: springRotateY }
      }
      className="p-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg)] flex flex-col items-center"
    >
      <h3 className="self-start font-semibold mb-4">Mazda RX-7</h3>
      <img src={rx7} alt="Arham's Mazda RX-7" className="w-full max-w-[220px]" />
    </motion.div>
  )
}
```

- [ ] **Step 3: Mount it in `App.tsx`**

In `src/App.tsx`, add the import and render it between `SkillsSection` and `Footer`:

```tsx
import { OffTheClockSection } from './components/OffTheClockSection'
```

```tsx
        <SkillsSection />
        <OffTheClockSection />
      </main>
      <Footer />
```

- [ ] **Step 4: Typecheck**

Run: `npm run typecheck`
Expected: no errors.

- [ ] **Step 5: Manual verification**

Run: `npm run dev`, scroll to "Off the clock". Expected: 3 slightly-rotated cards. Guitar's 5 bars bounce continuously without needing hover. The RX-7 card tilts in 3D following the cursor and springs back to its resting rotation on mouse-leave. The 3 gaming pills show the hitbox ring on hover and burst + blip on click. Under reduced motion: bars sit static at their fixed heights, the RX-7 card doesn't tilt.

- [ ] **Step 6: Commit**

```bash
git add src/components/OffTheClockSection.tsx src/index.css src/App.tsx
git commit -m "feat: add the Off the clock hobbies section"
```

---

## Task 16: Footer magnetic links and final cleanup

**Files:**
- Modify: `src/components/Footer.tsx`
- Delete: top-level `assets/` folder

**Interfaces:** none new.

- [ ] **Step 1: Rewrite `Footer.tsx`**

Replace the full contents of `src/components/Footer.tsx`:

```tsx
import { motion } from 'framer-motion'
import { useMagnetic } from '../lib/magnetic'

const LINKS = [
  { label: 'Email', href: 'mailto:arhamurrahemeen@gmail.com' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/muhammad-arham-rajput' },
  { label: 'GitHub', href: 'https://github.com/Arhamurrahemeen' },
]

export function Footer() {
  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-20 border-t border-[var(--color-border)] py-24"
    >
      <div className="mx-auto max-w-5xl px-6">
        <h2 id="contact-heading" className="text-3xl sm:text-4xl font-semibold mb-6">
          Get in touch
        </h2>
        <p className="text-lg text-[var(--color-fg-muted)] max-w-xl mb-8">
          Building something that needs to think for itself? I'd like to hear
          about it.
        </p>
        <ul className="flex flex-wrap gap-6">
          {LINKS.map((link) => (
            <li key={link.label}>
              <FooterLink label={link.label} href={link.href} />
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}

function FooterLink({ label, href }: { label: string; href: string }) {
  const magnetic = useMagnetic()
  return (
    <motion.a
      ref={magnetic.ref}
      href={href}
      data-hitbox
      animate={magnetic.animate}
      transition={magnetic.transition}
      onPointerMove={magnetic.onPointerMove}
      onPointerLeave={magnetic.onPointerLeave}
      className="text-sm underline underline-offset-4 decoration-[var(--color-border)] hover:decoration-[var(--color-fg)] rounded-[var(--radius-sm)] focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2"
    >
      {label}
    </motion.a>
  )
}
```

- [ ] **Step 2: Remove the top-level staging `assets/` folder**

Both images it held are already placed correctly: `hero-processor.png` is in `src/assets/`, and `mazda-rx7.png` was a duplicate of the pre-existing `src/assets/rx7-top.png` (used in Task 15). It's untracked, so this doesn't need `git rm`:

```bash
rm -rf assets/
```

- [ ] **Step 3: Full verification pass**

Run, in order:

```bash
npm run typecheck
npm test
npm run build
```

Expected: all three succeed with no errors.

Then `npm run dev` and walk the whole page top to bottom: Hero → About → TwinLab → Work → Experience → Skills → Off the clock → Contact. Confirm the nav's active-section highlight and per-section note still advance correctly through all 8 sections (including the new "Off the clock" entry). Confirm the custom cursor, hitbox effect, and magnetic buttons all behave as verified in their individual tasks, now alongside each other on the same page. Toggle `prefers-reduced-motion: reduce` and re-walk the page — nothing should move except what's explicitly exempted (pin-progress scroll tracking) per the design doc's §7.

- [ ] **Step 4: Commit**

```bash
git add src/components/Footer.tsx
git commit -m "feat: add magnetic hover to contact links, clean up staging assets"
```

---

## Self-review notes

**Spec coverage:** every numbered section of the design doc (§4.1–4.5 shared systems, §5.1–5.7 sections, the deletions and new files in §3, §6 tokens, §7 reduced motion, §8 testing) maps to at least one task above. §9's phase order is the task order.

**Cross-task consistency checked:** `data-hitbox` attribute name, `pointerX`/`pointerY`/`useLerpedPointer` export names from `pointer.ts`, `useMagnetic`'s returned field names (`ref`/`animate`/`transition`/`onPointerMove`/`onPointerLeave`), `RepelText`'s `text`/`className` props and `data-repel-text` attribute, and `pinProgress`'s signature are used identically everywhere they're consumed across tasks 2–16.

**Known follow-up, not blocking:** `StatGauge`'s inline no-op `MotionValue` fallback in Task 10 is a style compromise flagged inline — fine to leave, or split into two components during implementation if a reviewer prefers.
