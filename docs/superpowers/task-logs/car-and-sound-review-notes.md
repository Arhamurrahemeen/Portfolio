# Scroll car + sound — review notes worth keeping

Companion to `docs/superpowers/plans/2026-08-05-scroll-car-and-sound.md`.
Read before touching `ScrollCar.tsx` or `src/lib/audio.ts`.

## Three bugs that static review cannot catch

Every one of these passed a typecheck, a build, and a diff review before being
caught. They are all *runtime value-type or timing* faults.

**1. Framer Motion cannot interpolate mixed CSS units.**
`useTransform(progress, [0, 1], ['7px', 'calc(100% - 7px)'])` does not
interpolate — Framer pins the value to the end of the range, and the car sat
motionless at the bottom of its lane. The fix is to keep the animated range a
single interpolatable shape (pure percentages) and put any pixel inset on a
non-animated wrapper element. If you ever need a `calc()` offset in a motion
value, measure it in JS and animate plain numbers instead.

**2. `useVelocity(scrollYProgress)` is in fractions-of-page per second, not pixels.**
The lean's input range was `[-2, 2]`, which on a ~4200px page needs ~8500px/s.
Real wheel scrolling is 500–1500px/s, so the lean was mathematically present and
visually nonexistent. The working range is `[-0.35, 0.35]`. Note `VELOCITY_STOP
= 0.05` in the same file was always correctly scaled, which is exactly why the
mistake looked plausible next to it.

**3. Scheduling on a suspended `AudioContext` stacks everything at t=0.**
`playNote` used to create and resume its own context. On a suspended context
`currentTime` never advances, so every note a visitor accumulated by scrolling
was scheduled at 0 — and then fired *simultaneously* on their first press. Six
notes at 0.25 gain is 1.5 into `destination`: hard clipping. `playNote` now
returns unless a context already exists and is `'running'`. Only `playClick`
may create or resume one, because it runs inside a real gesture.

## StrictMode eats "first run" boolean guards

`main.tsx` enables `<StrictMode>`, which double-invokes effect setup on mount.
Refs are not reset between the two invocations, so a `const isFirst = useRef(true)`
guard is *consumed* by the first pass and the second pass runs the body. The
note-on-section-change effect uses a compare-to-previous-value pattern instead,
which is idempotent under double invocation. Never use a consume-a-boolean ref
to mean "skip the first run".

## Verifying this code in a browser

`document.hidden` is **true** while the Chrome automation tool evaluates
JavaScript. That throttles `requestAnimationFrame`, which is what drives Framer
Motion's motion values — so reading positions via `window.scrollTo()` plus
`getComputedStyle` returns stale values and invents bugs that do not exist.

Use real input (wheel scroll, key presses) and read position from screenshots,
or read JS values only immediately after real input. For audio, wrap
`window.AudioContext` before the first gesture and record
`createBufferSource`/`start()` calls with their buffer length, `currentTime`,
and context state — that proves what actually sounded, which no amount of code
reading can.

## Accepted behaviour, not bugs

- **Notes are silent until the visitor's first click.** Browsers only unlock
  audio after a gesture, and `playNote` deliberately does not force it. This is
  spec §5.6.
- **Sound is on by default.** Nothing can play before a gesture, so the first
  thing anyone hears is the click of the button they just pressed.
- **The car is `aria-hidden`.** The nav already announces position via
  `aria-current`; exposing the car would report it twice.
