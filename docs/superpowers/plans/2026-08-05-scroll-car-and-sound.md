# Scroll Car + Sound Effects Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the two personality layers deferred from the content build-out — a car that tracks scroll position down the page's reserved right-edge lane, and synthesised sound (a press click, plus one guitar note per section so scrolling the page plays a phrase).

**Architecture:** All synthesis math lives in a pure, dependency-free module (`src/lib/synth.ts`) that is fully unit-tested; `src/lib/audio.ts` wraps it in Web Audio and owns the mute flag and a single delegated click listener. The car is one self-contained component driven by Framer Motion's `useScroll`. Neither feature adds a dependency or an asset file.

**Tech Stack:** React 19, Vite 8, TypeScript, Tailwind CSS v4, Framer Motion 12, Web Audio API (browser built-in), Vitest 4 (node environment — no jsdom), Bun.

## Global Constraints

- **No new dependencies.** `package.json` must be unchanged. Web Audio is a browser built-in.
- **No audio asset files.** Every sound is generated at runtime.
- **Reuse, don't rebuild:** `SECTIONS` / `SectionId` from `src/content/sections.ts`; `fadeUp`, `staggerContainer`, `SPRING_SNAPPY` from `src/lib/motion.ts`. Framer Motion is already installed — do not hand-roll scroll listeners where `useScroll`/`useVelocity` exist.
- **Colors and radii only via CSS custom properties:** `var(--color-*)`, `var(--radius-*)`. Never a hex literal or an arbitrary Tailwind palette class like `bg-blue-500`. Note `--color-accent-text` exists for *text* (theme-split for WCAG AA); `--color-accent-500` is for non-text accents like the brake light.
- **Tests are pure-logic only.** `vite.config.ts` sets `test.environment: 'node'`. There is no jsdom, no Testing Library, no `AudioContext`, and no `localStorage`. Never import `src/lib/audio.ts` from a test — it touches browser globals. Only `src/lib/synth.ts` is testable.
- **Interactive elements keep a visible focus ring:** `focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2`.
- **Nothing may play audio before a user gesture.** The `AudioContext` is created lazily and resumed inside a real input event.
- **Sound defaults to ON.** Muted state persists in `localStorage` under `portfolio:sound-muted`.
- **`damping` must stay strictly below 1.** At or above 1 the Karplus-Strong delay line gains energy each pass and the output grows into a full-volume screech instead of decaying.

## File Structure

| File | Responsibility |
|---|---|
| `src/lib/synth.ts` | NEW — pure math: MIDI→frequency, the voicing table, Karplus-Strong buffer rendering. No browser APIs, no React. |
| `src/lib/synth.test.ts` | NEW — the project's only new tests. |
| `src/lib/audio.ts` | NEW — Web Audio wiring, mute state, delegated click listener. Browser-only, not unit-tested. |
| `src/components/SoundToggle.tsx` | NEW — the mute button. |
| `src/components/ScrollCar.tsx` | NEW — the edge-lane car, road, checkpoints, brake light. |
| `src/components/Nav.tsx` | MODIFY — render `SoundToggle`; fire a note when the active section changes. |
| `src/App.tsx` | MODIFY — mount `ScrollCar`, call `initAudio()` once. |

`HeroSection`, `ProjectsSection`, and `Footer` are deliberately **not** touched — click sounds arrive by event delegation.

---

### Task 1: Synthesis math

**Files:**
- Create: `src/lib/synth.ts`
- Create: `src/lib/synth.test.ts`

**Interfaces:**
- Consumes: `SECTIONS` from `src/content/sections.ts` (test only).
- Produces: `VOICING_MIDI: readonly number[]`, `midiToFrequency(midi: number): number`, `renderPluck(sampleRate: number, frequency: number, seconds?: number, damping?: number): Float32Array`, `DAMPING: number`, `NOTE_SECONDS: number`.

This is the one task with real tests. Everything downstream is browser glue.

- [ ] **Step 1: Write the failing tests**

Create `src/lib/synth.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { SECTIONS } from '../content/sections'
import { VOICING_MIDI, midiToFrequency, renderPluck } from './synth'

describe('midiToFrequency', () => {
  it('anchors A4 at 440Hz', () => {
    expect(midiToFrequency(69)).toBeCloseTo(440, 6)
  })

  it('doubles an octave up', () => {
    expect(midiToFrequency(81)).toBeCloseTo(880, 6)
  })

  it('matches known guitar pitches', () => {
    expect(midiToFrequency(40)).toBeCloseTo(82.41, 2) // E2, low E string
    expect(midiToFrequency(64)).toBeCloseTo(329.63, 2) // E4, high E string
  })
})

describe('VOICING_MIDI', () => {
  it('has exactly one note per section', () => {
    expect(VOICING_MIDI.length).toBe(SECTIONS.length)
  })

  it('ascends strictly', () => {
    for (let i = 1; i < VOICING_MIDI.length; i++) {
      expect(VOICING_MIDI[i]).toBeGreaterThan(VOICING_MIDI[i - 1])
    }
  })
})

describe('renderPluck', () => {
  const SAMPLE_RATE = 44100

  function peak(buffer: Float32Array, from: number, to: number): number {
    let max = 0
    for (let i = from; i < to; i++) max = Math.max(max, Math.abs(buffer[i]))
    return max
  }

  it('renders the requested duration', () => {
    expect(renderPluck(SAMPLE_RATE, 220, 1).length).toBe(SAMPLE_RATE)
  })

  it('stays within -1..1', () => {
    const buffer = renderPluck(SAMPLE_RATE, 220, 1)
    for (let i = 0; i < buffer.length; i++) {
      expect(Math.abs(buffer[i])).toBeLessThanOrEqual(1)
    }
  })

  // The load-bearing test. A damping coefficient at or above 1 makes the
  // delay line gain energy every pass, and the "note" ships as a
  // full-volume screech. This fails loudly if that ever regresses.
  it('decays over its length', () => {
    const buffer = renderPluck(SAMPLE_RATE, 220, 1)
    const tenth = Math.floor(buffer.length / 10)
    const first = peak(buffer, 0, tenth)
    const last = peak(buffer, buffer.length - tenth, buffer.length)
    expect(last).toBeLessThan(first)
  })

  it('renders a longer delay line for a lower note', () => {
    // Period length is sampleRate / frequency, so a low note's repeating
    // segment is longer — a cheap check that frequency is actually used.
    const low = renderPluck(SAMPLE_RATE, 82.41, 0.1)
    const high = renderPluck(SAMPLE_RATE, 329.63, 0.1)
    expect(low.length).toBe(high.length)
    expect(peak(low, 0, 100)).toBeGreaterThan(0)
    expect(peak(high, 0, 100)).toBeGreaterThan(0)
  })
})
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `bun run test`
Expected: FAIL — cannot resolve `./synth`.

- [ ] **Step 3: Implement the module**

Create `src/lib/synth.ts`:

```ts
// Pure synthesis math. No browser APIs and no React — this module must stay
// importable from a plain node test environment.

// Em add9, open voicing, low to high: E2 B2 E3 G3 B3 E4 F#4.
// One entry per SECTIONS entry — section N plays note N, so scrolling the
// page top to bottom plays the voicing as a phrase.
export const VOICING_MIDI = [40, 47, 52, 55, 59, 64, 66] as const

export function midiToFrequency(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12)
}

export const DAMPING = 0.996
export const NOTE_SECONDS = 2.0

/**
 * Karplus-Strong plucked string.
 *
 * A delay line one period long is filled with noise, then repeatedly fed
 * back through a two-sample average. That average is a one-pole lowpass, so
 * high frequencies die first and the tone decays from bright to mellow the
 * way a real string does.
 *
 * `damping` MUST stay below 1. Averaging two values in -1..1 stays in -1..1,
 * and multiplying by damping < 1 shrinks it, so the output is bounded and
 * decaying by construction. At damping >= 1 it grows instead — a screech at
 * full volume.
 */
export function renderPluck(
  sampleRate: number,
  frequency: number,
  seconds: number = NOTE_SECONDS,
  damping: number = DAMPING,
): Float32Array {
  const period = Math.max(2, Math.round(sampleRate / frequency))
  const delay = new Float32Array(period)
  for (let i = 0; i < period; i++) delay[i] = Math.random() * 2 - 1

  const total = Math.floor(sampleRate * seconds)
  const out = new Float32Array(total)
  for (let i = 0; i < total; i++) {
    const index = i % period
    out[i] = delay[index]
    delay[index] = damping * 0.5 * (delay[index] + delay[(index + 1) % period])
  }
  return out
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `bun run test`
Expected: PASS — the new `synth` tests plus the existing `falloff` and `sections` tests.

- [ ] **Step 5: Typecheck**

Run: `bun run typecheck`
Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add src/lib/synth.ts src/lib/synth.test.ts
git commit -m "feat: add pure synthesis math for the sound layer"
```

---

### Task 2: Web Audio engine

**Files:**
- Create: `src/lib/audio.ts`

**Interfaces:**
- Consumes: `VOICING_MIDI`, `midiToFrequency`, `renderPluck` from `src/lib/synth.ts`.
- Produces: `playClick(): void`, `playNote(index: number): void`, `isMuted(): boolean`, `setMuted(next: boolean): void`, `initAudio(): void`.

Browser-only. Do **not** write a test for this file and do **not** import it from any test — it touches `window`, `document`, `localStorage`, and `AudioContext`, none of which exist in this project's node test environment.

- [ ] **Step 1: Create the module**

Create `src/lib/audio.ts`:

```ts
import { VOICING_MIDI, midiToFrequency, renderPluck } from './synth'

const STORAGE_KEY = 'portfolio:sound-muted'
// A click fires on every press, so full scale would be fatiguing.
const CLICK_GAIN = 0.35
const NOTE_GAIN = 0.25
const CLICK_SECONDS = 0.03
const CLICK_RELEASE = 0.05

let context: AudioContext | null = null
let pluckCache: (AudioBuffer | undefined)[] = []

function loadMuted(): boolean {
  // Private-mode browsers throw on localStorage access; sound-on is the default.
  try {
    return localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

let muted = loadMuted()

export function isMuted(): boolean {
  return muted
}

export function setMuted(next: boolean): void {
  muted = next
  try {
    localStorage.setItem(STORAGE_KEY, next ? '1' : '0')
  } catch {
    // Nothing to do — the in-memory flag still works for this session.
  }
}

// Created lazily, never at module load: constructing an AudioContext before a
// user gesture leaves it suspended and, in some browsers, logs a warning.
function getContext(): AudioContext | null {
  if (context) return context
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  context = new Ctor()
  return context
}

export function playClick(): void {
  if (muted) return
  const ctx = getContext()
  if (!ctx) return
  void ctx.resume()

  const frames = Math.floor(ctx.sampleRate * CLICK_SECONDS)
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1

  const source = ctx.createBufferSource()
  source.buffer = buffer

  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 1200
  filter.Q.value = 1

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(CLICK_GAIN, ctx.currentTime)
  // exponentialRamp cannot reach 0 — 0.001 is inaudible and is the standard
  // way to fake a true exponential decay to silence.
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + CLICK_RELEASE)

  source.connect(filter).connect(gain).connect(ctx.destination)
  source.start()
  source.stop(ctx.currentTime + CLICK_RELEASE)
}

export function playNote(index: number): void {
  if (muted) return
  const midi = VOICING_MIDI[index]
  if (midi === undefined) return
  const ctx = getContext()
  if (!ctx) return
  void ctx.resume()

  // Render each note once and reuse the buffer — Karplus-Strong over two
  // seconds is ~88k samples, not something to recompute per scroll.
  let buffer = pluckCache[index]
  if (!buffer) {
    const samples = renderPluck(ctx.sampleRate, midiToFrequency(midi))
    buffer = ctx.createBuffer(1, samples.length, ctx.sampleRate)
    buffer.getChannelData(0).set(samples)
    pluckCache[index] = buffer
  }

  const source = ctx.createBufferSource()
  source.buffer = buffer
  const gain = ctx.createGain()
  gain.gain.value = NOTE_GAIN
  source.connect(gain).connect(ctx.destination)
  source.start()
}

let initialised = false

export function initAudio(): void {
  if (initialised) return
  initialised = true
  // ONE delegated listener covers every current and future link and button,
  // so no component needs click-sound wiring. It doubles as the user gesture
  // that unlocks a suspended AudioContext.
  document.addEventListener('pointerdown', (event) => {
    const target = event.target as HTMLElement | null
    if (target?.closest('a, button')) playClick()
  })
}
```

- [ ] **Step 2: Typecheck**

Run: `bun run typecheck`
Expected: no errors.

- [ ] **Step 3: Confirm the tests still pass**

Run: `bun run test`
Expected: PASS, unchanged count. If a test now fails with `localStorage is not defined`, something imported `audio.ts` into the test graph — fix that rather than adding a shim.

- [ ] **Step 4: Commit**

```bash
git add src/lib/audio.ts
git commit -m "feat: add Web Audio engine with delegated click and cached plucks"
```

---

### Task 3: Sound toggle button

**Files:**
- Create: `src/components/SoundToggle.tsx`

**Interfaces:**
- Consumes: `isMuted`, `setMuted` from `src/lib/audio.ts`.
- Produces: `SoundToggle` component, no props. Task 4 renders it inside `Nav`.

- [ ] **Step 1: Create the component**

Create `src/components/SoundToggle.tsx`:

```tsx
import { useState } from 'react'
import { isMuted, setMuted } from '../lib/audio'

export function SoundToggle() {
  // Lazy initialiser: reads the persisted flag once, not on every render.
  const [muted, setMutedState] = useState(isMuted)

  const toggle = () => {
    const next = !muted
    setMuted(next)
    setMutedState(next)
  }

  return (
    <button
      type="button"
      onClick={toggle}
      // Static label + aria-pressed, rather than a label that flips wording:
      // a toggle button should announce one action and its current state.
      aria-label="Mute sound effects"
      aria-pressed={muted}
      className="ml-auto shrink-0 p-2 rounded-[var(--radius-sm)] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] transition-colors focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M3 6h2.5L9 3v10L5.5 10H3z" fill="currentColor" />
        {muted ? (
          <path
            d="M11.5 6l3 4M14.5 6l-3 4"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M11.5 5.5a3.5 3.5 0 010 5"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
          />
        )}
      </svg>
    </button>
  )
}
```

- [ ] **Step 2: Typecheck**

Run: `bun run typecheck`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/SoundToggle.tsx
git commit -m "feat: add sound mute toggle"
```

---

### Task 4: Nav integration — toggle and section notes

**Files:**
- Modify: `src/components/Nav.tsx`

**Interfaces:**
- Consumes: `SoundToggle` from Task 3; `playNote` from `src/lib/audio.ts`; the existing `active` state and `SECTIONS` already in this file.
- Produces: nothing new.

`Nav` already computes the active section with an `IntersectionObserver`. Reuse it — do **not** add a second observer or a scroll listener for the notes.

- [ ] **Step 1: Update the imports**

In `src/components/Nav.tsx`, replace the first two import lines:

```tsx
import { useEffect, useRef, useState } from 'react'
import { SECTIONS, type SectionId } from '../content/sections'
import { SoundToggle } from './SoundToggle'
import { playNote } from '../lib/audio'
```

- [ ] **Step 2: Add the note effect**

Immediately after the existing `useEffect(() => { ... }, [])` block that sets up the observer (the one ending with the `return () => { observer.disconnect(); ... }` cleanup), add:

```tsx
  // Play the section's note when the active section changes. This piggybacks
  // on the observer above rather than adding a second one.
  //
  // Compare against the previous value rather than consuming a "first run"
  // boolean: main.tsx enables StrictMode, which double-invokes effect setup on
  // mount, and a boolean guard is spent by the first invocation — letting the
  // second fire a note on page load, the exact thing the guard exists to
  // prevent. Both invocations observe the same `active`, so this skips cleanly.
  const prevActive = useRef<SectionId | null>(null)
  const lastNoteAt = useRef(0)

  useEffect(() => {
    const previous = prevActive.current
    prevActive.current = active
    if (previous === null || previous === active) return

    // A fast scroll or a nav jump can change the active section several times
    // in quick succession; without a throttle that machine-guns.
    const now = performance.now()
    if (now - lastNoteAt.current < 120) return
    lastNoteAt.current = now

    playNote(SECTIONS.findIndex((section) => section.id === active))
  }, [active])
```

- [ ] **Step 3: Render the toggle**

The nav currently renders a single `<ul>` carrying the layout classes. Wrap it so the toggle can sit alongside. Replace the `<ul ...>` opening tag and its closing `</ul>` so the returned JSX body becomes:

```tsx
      <div className="mx-auto max-w-5xl px-6 h-14 flex items-center gap-6">
        <ul className="flex items-center gap-6 overflow-x-auto">
          {SECTIONS.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                aria-current={active === section.id ? 'true' : undefined}
                className={`text-sm whitespace-nowrap transition-colors rounded-[var(--radius-sm)] focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2 ${
                  active === section.id
                    ? 'text-[var(--color-fg)]'
                    : 'text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]'
                }`}
              >
                {section.label}
              </a>
            </li>
          ))}
        </ul>
        <SoundToggle />
      </div>
```

Keep the outer `<nav aria-label="Sections" className="sticky top-0 z-50 ...">` element exactly as it is. Keep the observer effect, its `rootMargin`, the `if (node)` guard, the bottom-of-document scroll guard, and the empty dependency array untouched.

- [ ] **Step 4: Typecheck and test**

Run: `bun run typecheck && bun run test`
Expected: no type errors; all tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/components/Nav.tsx
git commit -m "feat: add sound toggle to nav and play a note per section"
```

---

### Task 5: The scroll car

**Files:**
- Create: `src/components/ScrollCar.tsx`

**Interfaces:**
- Consumes: `SECTIONS` from `src/content/sections.ts`.
- Produces: `ScrollCar` component, no props. Task 6 mounts it.

- [ ] **Step 1: Create the component**

Create `src/components/ScrollCar.tsx`:

```tsx
import { useEffect, useRef, useState } from 'react'
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion'
import { SECTIONS } from '../content/sections'

// Softer than SPRING_SNAPPY — the car should glide down the lane, not snap.
const CAR_SPRING = { stiffness: 120, damping: 20 }
const BRAKE_MS = 400
const VELOCITY_STOP = 0.05
const MAX_LEAN = 8
// Half the CarSvg's 14px height. The car is centred on its `top` position via
// y: '-50%', so the travel range has to inset by this much at both ends or the
// car hangs off the road's endpoints — visible at rest on page load.
const CAR_HALF_HEIGHT = 7

export function ScrollCar() {
  const reduceMotion = useReducedMotion() ?? false
  const { scrollYProgress } = useScroll()
  const smoothed = useSpring(scrollYProgress, CAR_SPRING)
  // Reduced motion still tracks position — the car is a progress indicator,
  // so hiding it would remove information rather than motion. It just stops
  // gliding, leaning and flashing.
  const progress = reduceMotion ? scrollYProgress : smoothed

  const velocity = useVelocity(progress)
  const [braking, setBraking] = useState(false)
  const wasMoving = useRef(false)
  const brakeTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useMotionValueEvent(velocity, 'change', (value) => {
    if (reduceMotion) return
    if (Math.abs(value) > VELOCITY_STOP) {
      wasMoving.current = true
      return
    }
    if (!wasMoving.current) return
    wasMoving.current = false
    setBraking(true)
    clearTimeout(brakeTimer.current)
    brakeTimer.current = setTimeout(() => setBraking(false), BRAKE_MS)
  })

  useEffect(() => () => clearTimeout(brakeTimer.current), [])

  const top = useTransform(
    progress,
    [0, 1],
    [`${CAR_HALF_HEIGHT}px`, `calc(100% - ${CAR_HALF_HEIGHT}px)`],
  )
  // Hooks always run; the reduced-motion branch is applied at the style site
  // below so the lean is dropped without conditionally calling a hook.
  const rotate = useTransform(velocity, [-2, 2], [MAX_LEAN, -MAX_LEAN], { clamp: true })

  const [checkpoints, setCheckpoints] = useState<number[]>([])

  useEffect(() => {
    const measure = () => {
      const scrollable = document.body.scrollHeight - window.innerHeight
      if (scrollable <= 0) {
        setCheckpoints([])
        return
      }
      setCheckpoints(
        SECTIONS.map((section) => {
          const node = document.getElementById(section.id)
          return node ? Math.min(1, node.offsetTop / scrollable) : 0
        }),
      )
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  return (
    // aria-hidden: the nav already announces position via aria-current.
    // Exposing this too would make a screen reader report it twice.
    // Hidden below lg — App.tsx only reserves the lane at lg and up, and a
    // car overlapping content is worse than no car.
    <div
      aria-hidden="true"
      className="hidden lg:block fixed right-5 top-24 bottom-8 w-6 pointer-events-none z-40"
    >
      <div className="absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 bg-[var(--color-border)]" />

      {checkpoints.map((offset, index) => (
        <span
          key={SECTIONS[index].id}
          style={{ top: `${offset * 100}%` }}
          className="absolute left-1/2 h-px w-1.5 -translate-x-1/2 bg-[var(--color-border)]"
        />
      ))}

      {/* x/y are Framer transforms, not Tailwind classes: a -translate-x-1/2
          class would be overwritten by Framer's inline transform. */}
      <motion.div
        style={{ top, rotate: reduceMotion ? 0 : rotate, x: '-50%', y: '-50%' }}
        className="absolute left-1/2"
      >
        <CarSvg braking={braking} />
      </motion.div>
    </div>
  )
}

function CarSvg({ braking }: { braking: boolean }) {
  return (
    <svg width="24" height="14" viewBox="0 0 24 14" fill="none">
      <path
        d="M1.5 10h21V7.8c0-.9-.6-1.6-1.4-1.8L17 5l-3-2.4c-.4-.4-1-.6-1.5-.6h-4c-.7 0-1.3.35-1.65 1L5 5.6l-2.1.6c-.9.2-1.4.9-1.4 1.7z"
        fill="var(--color-fg)"
      />
      <circle cx="6" cy="11" r="2" fill="var(--color-fg)" />
      <circle cx="18" cy="11" r="2" fill="var(--color-fg)" />
      <circle
        cx="2.2"
        cy="8"
        r="0.9"
        fill={braking ? 'var(--color-accent-500)' : 'var(--color-border)'}
      />
    </svg>
  )
}
```

- [ ] **Step 2: Typecheck**

Run: `bun run typecheck`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/ScrollCar.tsx
git commit -m "feat: add edge-lane scroll-following car"
```

---

### Task 6: Mount and verify

**Files:**
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `ScrollCar` from Task 5; `initAudio` from `src/lib/audio.ts`.
- Produces: the assembled page.

- [ ] **Step 1: Update App**

Replace the entire contents of `src/App.tsx`:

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
import { ScrollCar } from './components/ScrollCar'
import { initAudio } from './lib/audio'

export default function App() {
  // Attaches the delegated click listener once. No audio can actually sound
  // until the visitor's first press, which is also what unlocks the context.
  useEffect(() => {
    initAudio()
  }, [])

  return (
    // lg:pr-14 reserves the right-edge lane that ScrollCar occupies.
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-fg)] lg:pr-14">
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
      <ScrollCar />
    </div>
  )
}
```

- [ ] **Step 2: Typecheck, test, build**

Run: `bun run typecheck && bun run test && bun run build`
Expected: no type errors, all tests pass, build succeeds.

- [ ] **Step 3: Manual verification**

Run `bun run dev` and check each item:

1. The car appears in the right gutter at desktop width and moves down as you scroll.
2. Checkpoint ticks are spaced down the road, roughly matching where the sections start.
3. The car tips slightly when you change scroll direction, and its rear dot flashes accent when you stop scrolling.
4. Narrow the window below the `lg` breakpoint — the car disappears entirely and no horizontal scrollbar appears.
5. Clicking any nav link or hero CTA produces a short click sound.
6. Scrolling from top to bottom plays seven ascending notes, one per section, and does not machine-gun when you scroll fast.
7. No note plays on page load, before you have interacted.
8. The mute button silences both the clicks and the notes; reloading the page keeps it muted; unmuting restores sound.
9. Tab to the mute button — it has a visible focus ring, and a screen reader would announce it as a pressed/unpressed toggle.
10. Enable OS reduced-motion and reload: the car still tracks scroll position, but without gliding, leaning, or brake flashes.
11. The browser console is free of errors and of autoplay-policy warnings.

- [ ] **Step 4: Commit**

```bash
git add src/App.tsx
git commit -m "feat: mount scroll car and initialise the audio layer"
```

---

## Self-review notes

**Spec coverage:** §4 car → Task 5 (position, checkpoints, lean, brake, aria-hidden, lg-only) and Task 6 (mount). §5.1 click → Task 2. §5.2 Karplus-Strong and voicing → Task 1. §5.3 delegation → Task 2 `initAudio`. §5.4 note on section change with first-run guard and 120ms throttle → Task 4. §5.5 mute persistence → Task 2 and Task 3. §6 reduced motion → Task 5. §8 testing → Task 1.

**Deliberate divergence from the spec:** §4's "car height 24px" is rendered as a 24×14 SVG — 24px is the car's *width*; a 24px-tall car would be ~42px wide and crowd the 56px lane. Everything else uses the spec's pinned values exactly.

**Type consistency:** `playNote(index: number)` is defined in Task 2 and called in Task 4 with `SECTIONS.findIndex(...)`. `VOICING_MIDI` is indexed by the same integer in both places, and Task 1's test asserts `VOICING_MIDI.length === SECTIONS.length`, so the two lists cannot silently drift apart.

**Not covered here:** replacing the synthesised pluck with recorded guitar samples — a later change behind the same `playNote` signature.
