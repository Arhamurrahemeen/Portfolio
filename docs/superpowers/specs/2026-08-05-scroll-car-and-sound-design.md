# Scroll car + sound effects — design

**Date:** 2026-08-05
**Status:** approved
**Predecessor:** `2026-08-05-portfolio-content-buildout-design.md` §8 recorded the
direction for both layers. This spec settles the specifics and supersedes §8
on two points, noted in §7.

## 1. Problem

The content build-out shipped a full page but the personality layer Arham
asked for after Hero — *"games touch (button sound/feel like Minecraft), Music
elements and cars elements like animated scroll motion car which follows you
throughout the site"* — is still absent.

Both pieces are now unblocked: `src/content/sections.ts` gives them an ordered
registry, and `App.tsx` already reserves a right-edge lane (`lg:pr-14`).

Success criteria:

- A car tracks scroll position down the reserved lane across the whole page.
- Pressing anything makes a click; scrolling the page top to bottom plays a
  seven-note phrase.
- No new runtime dependencies and no audio asset files.
- Nothing plays before a deliberate user gesture.

## 2. Decisions taken in brainstorming

| Question | Decision |
|---|---|
| Sound source | **Synthesised in-browser** via Web Audio. No recordings, no licensing, no asset files. Arham's own guitar samples can replace the synth later behind the same interface. |
| Scope | **One spec** covering both layers. They share only the `SECTIONS` registry. |
| Sound default | **On.** Browsers block audio until a user gesture, so nothing can play on load. Visible mute in the nav, persisted. |
| Car look | **Minimal side-profile silhouette**, hand-written inline SVG, ~24px, single accent colour. No art to source — deliberately avoiding the Dragon Cursor's unresolved placeholder. |
| Voicing | **Em add9, open** — E–B–E–G–B–E–F♯. |

## 3. Architecture

```
src/lib/audio.ts             NEW  synth, mute state, click delegation (no React)
src/lib/audio.test.ts        NEW  pure checks
src/components/ScrollCar.tsx NEW
src/components/SoundToggle.tsx NEW
src/components/Nav.tsx       MOD  render the toggle; fire a note on section change
src/App.tsx                  MOD  mount ScrollCar
```

`audio.ts` holds no React. It owns the `AudioContext`, the synthesis, the mute
flag, and the delegated click listener, and exposes a small surface:
`playClick()`, `playNote(index)`, `isMuted()`, `setMuted(boolean)`,
`initAudio()`. Everything else consumes that interface, which is what makes
swapping synthesis for real samples a one-function change later.

## 4. The car

`ScrollCar.tsx`, mounted once in `App.tsx`. Fixed to the right edge inside the
existing `lg:pr-14` lane. **Hidden below `lg`** — there is no gutter at those
widths and a car overlapping content is worse than no car.

- **Position.** `useScroll().scrollYProgress` → `useSpring` → `translateY`
  along a 1px vertical road. Framer Motion is already a dependency.
- **Checkpoints.** One tick per `SECTIONS` entry, positioned at
  `element.offsetTop / totalScrollableHeight`. Measured on mount and on
  resize. Ticks the car has passed tint to `--color-accent-500`.
- **Lean.** `useVelocity` on the scroll progress maps to rotation, clamped to
  **±8°**, so the car tips into direction changes. Stylised, not physical.
- **Brake light.** A dot on the car's rear lights `--color-accent-500` when
  velocity magnitude falls below **0.05** having previously been above it, and
  stays lit for **400ms**.

Fixed values so the implementation is unambiguous: car height **24px**, road
width **1px** in `--color-border`, checkpoint tick **6px** wide, container
`fixed right-5 top-24 bottom-8 hidden lg:block`, spring
`{ stiffness: 120, damping: 20 }` (softer than `SPRING_SNAPPY` — the car
should glide, not snap).
- **`aria-hidden="true"`.** The car duplicates what the nav already announces
  via `aria-current`. Exposing it would make a screen reader report position
  twice. It is decorative by construction.

## 5. The audio

### 5.1 Click

A short noise burst: an `AudioBufferSourceNode` of white noise, **30ms**,
through a bandpass at **1200Hz, Q = 1.0**, into a gain node ramping
exponentially from **0.35** to **0.001** over **50ms**. That is the wood-block
"tock". Peak gain is 0.35 rather than 1.0 because a click fires on every press
and full-scale would be fatiguing.

### 5.2 Notes — Karplus-Strong

For each of the seven notes, render once into a cached `AudioBuffer`:

1. Delay line length `N = round(sampleRate / frequency)`, filled with noise in
   −1..1.
2. For each output sample: emit `delay[i % N]`, then write back
   `damping * 0.5 * (delay[i % N] + delay[(i + 1) % N])`.

The averaging is the one-pole lowpass that makes the tone decay from bright to
mellow like a real plucked string. Because averaging two values in −1..1 stays
in −1..1 and `damping < 1` shrinks it, the output is bounded and monotonically
decaying by construction — which §8 tests.

Fixed values: `damping = 0.996`, buffer length **2.0s**, playback gain
**0.25**. `damping` must stay strictly below 1 — at or above it the delay line
gains energy instead of losing it.

Frequencies come from MIDI numbers, not hardcoded floats:

```
Em add9 open voicing, low to high:
E2=40, B2=47, E3=52, G3=55, B3=59, E4=64, F#4=66
frequency = 440 * 2 ** ((midi - 69) / 12)
```

Indexed by position in `SECTIONS`, so section *n* plays note *n*.

### 5.3 Clicks are delegated, not wired per component

One `pointerdown` listener on `document`; if `e.target.closest('a, button')`
matches, play the click. Consequences, all deliberate:

- `HeroSection`, `ProjectsSection`, and `Footer` are **not modified at all**.
- Every interactive element added later gets the sound with no wiring.
- The same listener is the gesture that resumes a suspended `AudioContext`.

### 5.4 Notes reuse the nav's existing observer

`Nav` already computes `active` from its `IntersectionObserver`. A small
effect on `active` plays the corresponding note. No second observer, no new
scroll listener.

Two guards:

- **Skip the first run.** `active` initialises to `'hero'` on mount; without a
  ref guard the site would try to play a note on load.
- **Throttle to one note per 120ms.** Fast scrolling or a nav jump can change
  the active section several times in quick succession; without this it
  machine-guns.

### 5.5 Mute

`localStorage` key `portfolio:sound-muted`, default unmuted. `SoundToggle` is a
`<button>` in the nav with an inline speaker SVG, an `aria-label` that changes
between "Mute sound effects" and "Unmute sound effects", and the standard
focus-ring classes.

### 5.6 Accepted limitation

Browsers unlock audio only after a genuine user gesture. A visitor who scrolls
without ever clicking hears nothing until their first click. This is browser
policy, not a defect, and it is the same mechanism that guarantees nothing
ambushes anyone on page load.

## 6. Reduced motion

The car still tracks position — it is a progress indicator, and removing it
would remove information rather than motion. Under `prefers-reduced-motion` it
drops the spring (position updates instantly), the lean, and the brake flash.

Audio is unaffected. `prefers-reduced-motion` concerns motion, and there is no
standardised reduced-sound preference. Mute covers that need explicitly.

## 7. Supersedes the predecessor spec

`2026-08-05-portfolio-content-buildout-design.md` §8 said the audio layer would
use "Arham's own recorded guitar" and was "blocked on Arham recording ~8 guitar
samples". Both are now false: synthesis removes the blocker entirely, and the
build order no longer needs the car to ship first. The registry-indexed
per-section note and the edge-lane car behaviour are otherwise unchanged.

## 8. Testing

`vite.config.ts` sets `test.environment: 'node'` — no jsdom, so no component
tests, consistent with the rest of the project. The synthesis math is pure and
is where a real bug would hide:

- **Voicing table** — seven entries, strictly ascending, and
  `midiToFrequency(69) === 440` with A2/E4 checked against known values.
- **Karplus-Strong buffer** — expected length; every sample within −1..1; peak
  amplitude in the final tenth strictly less than in the first tenth.

That last assertion is the one that matters: a feedback coefficient above 1
produces a buffer that grows instead of decaying, which ships as a screech at
full volume. The test fails loudly instead.

## 9. Out of scope

- Replacing the synth with recorded guitar samples — a later change behind the
  same `playNote` interface.
- Hover sounds. Deliberately excluded: pointer-driven audio on every hover is
  the fastest way to make a site unbearable.
- Sound on the project cards. They have no `href` and are not interactive, so
  there is no press to give feedback for.
