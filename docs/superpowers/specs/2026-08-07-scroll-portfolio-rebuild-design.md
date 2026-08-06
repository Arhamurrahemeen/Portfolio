# Scroll-animated portfolio rebuild — design

**Date:** 2026-08-07
**Status:** approved
**Source:** `design_handoff_scroll_portfolio/README.md` (high-fidelity handoff;
gitignored, reference-only — colors/type/spacing/motion timing below are taken
directly from it). Assets `hero-processor.png` and `mazda-rx7.png` are already
staged in `src/assets/` (the latter as the pre-existing `rx7-top.png`).

## 1. Problem

The current site (shipped across the `dragon-cursor`, `ScrollCar`, and
content-buildout specs) is a simpler, calmer scroll site: fade-ups via a single
`Section` wrapper, a dragon-shaped scripted-flight cursor over the About
paragraph, and an edge-lane car that tracks scroll position. The handoff
specifies a substantially more ambitious Awwwards-style evolution: pinned
sections, a horizontal scroll-jacked project rail, a sitewide custom cursor,
a "hitbox" click effect (visual + synthesized sound), magnetic buttons, and a
new "Off the clock" section. Same content and IA, much heavier choreography.

Success criteria:

- Every section in the handoff (Hero → About → TwinLab → Work → Experience →
  Skills → Off the clock → Contact) implemented natively in React 19 + Vite +
  TypeScript + Tailwind v4 + Framer Motion, matching the specified colors,
  type, spacing, and motion timing.
- `prefers-reduced-motion` continues to fully disable parallax, cursor-follow,
  hitbox steps-transitions, and entrance keyframes, rendering content at rest
  immediately — this is a hard requirement carried over from the handoff.
- No new runtime dependencies beyond what's already installed.

## 2. Decisions taken in brainstorming

| Question | Decision |
|---|---|
| Dragon cursor vs. handoff's ring cursor | **Retire the dragon.** Its scripted-flight machinery goes. Its per-character pointer-repel math is generic, not dragon-specific, and is **extracted and kept** for the About paragraph's repel effect. |
| Section-note sound vs. hitbox blip | **Both, additive.** The existing per-section note (`playNote`, unchanged) and the new hitbox click blip fire on different events and don't conflict. |
| ScrollCar (RX-7 edge lane) | **Retired.** Not mentioned in the handoff; its `lg:pr-24` layout reservation and the car itself are removed. Its asset (`rx7-top.png`) is reused in the new "Cars" hobby card instead. |
| Rollout scope | **One spec, phased plan.** Coherent single design (shared tokens/cursor/hitbox used everywhere), sequenced in independently-shippable phases. |
| System dark mode | **Dropped.** The handoff specs one light theme plus one deliberate dark section (TwinLab). The existing `prefers-color-scheme: dark` block in `index.css` is removed; TwinLab's dark styling becomes fixed values, not a media-query swap. |
| `accentColor` / `motionEnergy` / `heroWord` prototype knobs | **Hardcoded**, not built as a live switcher. `motionEnergy = 1` (snappy), existing `--color-accent-500` token (already ≈ the default swatch), `heroWord = "THINK"`. Nothing in the brief asks visitors to retint the site live — that was a prototype demo affordance. |

## 3. Architecture

Scroll mechanics (pins, rail, parallax, counters) use Framer Motion's
`useScroll`/`useTransform`/`useSpring` + `position: sticky`, per the handoff's
own recommendation — motion values already update per-frame outside React's
render cycle, so this gets the handoff's "not React state, avoid re-render
cost" requirement for free without hand-rolled `requestAnimationFrame`
plumbing.

The two new sitewide systems (custom cursor, hitbox effect) follow the
existing `audio.ts` convention: one delegated mount point, plain-module state,
no per-callsite wiring, no React context.

```
src/lib/pointer.ts                 NEW  shared pointer position (plain module, like audio.ts)
src/lib/magnetic.ts                NEW  useMagnetic(strength) hook
src/lib/pinProgress.ts             NEW  pure clamp/normalize formula, shared by About + Work rail
src/lib/pinProgress.test.ts        NEW
src/lib/motion.ts                  MOD  + MOTION_ENERGY constant
src/lib/audio.ts                   MOD  + playHitbox()
src/lib/audio.test.ts              MOD  + playHitbox assertions

src/components/cursor/CustomCursor.tsx   NEW  ring + crosshair, lerped
src/components/hitbox/HitboxLayer.tsx    NEW  delegated [data-hitbox] ring + particles + sound
src/components/repel-text/RepelText.tsx  NEW  extracted from DragonCursorText, pointer-driven
src/components/repel-text/characterLayout.ts   MOVED from dragon-cursor/, unchanged
src/components/repel-text/falloff.ts           MOVED from dragon-cursor/, unchanged
src/components/repel-text/falloff.test.ts      MOVED, unchanged

src/components/dragon-cursor/            DELETED (DragonBody, DragonCursor, DragonFilters,
                                          DragonScene, useDragonFlight, flightPath(+test),
                                          usePointerPresence)
src/components/ScrollCar.tsx             DELETED
src/components/hero/NetworkGraphic.tsx   DELETED (superseded by hero-processor.png)

src/components/hero/HeroSection.tsx      MOD  parallax wordmark, magnetic CTAs, processor photo
src/components/AboutSection.tsx          MOD  pinned wrapper, RepelText, progress-gated stats
src/components/TwinLabSection.tsx        MOD  fixed dark styling, wordmark bleed
src/components/ProjectsSection.tsx       MOD  pinned horizontal scroll-jacked rail
src/components/ExperienceSection.tsx     MOD  minor spacing only (768px -> 820px)
src/components/SkillsSection.tsx         MOD  none functionally (GRID_STAGGER already 80ms)
src/components/OffTheClockSection.tsx    NEW  Guitar / Cars / Gaming cards
src/components/Footer.tsx                MOD  magnetic + data-hitbox on the 3 links
src/components/Nav.tsx                   MOD  data-hitbox on links
src/App.tsx                              MOD  mount CustomCursor + HitboxLayer, drop ScrollCar
src/content/sections.ts                  MOD  + hobbies entry between skills and contact
src/index.css                            MOD  fonts, drop dark media query, new keyframes
index.html                               MOD  Google Fonts link tags
```

## 4. Shared systems

### 4.1 Custom cursor

`src/lib/pointer.ts` tracks raw `clientX`/`clientY` as Framer Motion values via
one `pointermove` listener, installed lazily on first import (module-level
singleton, same lifecycle style as `audio.ts`'s lazy `AudioContext`). Exposes
`useLerpedPointer()` — the raw position plus a manually-lerped (`0.2` per
frame, matching the handoff, not a spring) position for the cursor ring to
trail behind.

`CustomCursor.tsx`, mounted once in `App.tsx`:

- 22px ring + a small two-line crosshair, `position: fixed`, `pointer-events:
  none`, follows the lerped position.
- Scales to **2.4×** over any `[data-hitbox]` or other interactive element,
  **1.7×** while hovering the About paragraph's `RepelText`.
- Hidden — native cursor returns — on coarse pointers or
  `prefers-reduced-motion: reduce` (checked via `matchMedia`, same guard style
  as the removed `usePointerPresence`). When hidden, `cursor: none` is never
  applied to `<body>`; the toggle is a class Framer sets only once the ring is
  confirmed active, so there's no window where the native cursor is hidden but
  no replacement is drawn.

### 4.2 Hitbox effect

`HitboxLayer.tsx`, mounted once in `App.tsx`. One delegated `pointerover` (for
the ring) and `pointerdown` (for the burst + sound) listener on `document`,
matching `event.target.closest('[data-hitbox]')` — the same delegation
pattern `audio.ts` already uses for `playClick`. Elements opt in with a bare
`data-hitbox` attribute; no wrapper component, no per-callsite JS.

- **Hover ring:** a blocky ring positioned over the matched element's
  `getBoundingClientRect()` via a portal, `transition-timing-function:
  steps(3)` — quantized, not eased.
- **Click:** 5–12 (scaled by `MOTION_ENERGY`) 5px square particles spawn at
  the click point in accent/foreground colors, burst outward on random
  angle/distance, fade + scale to 0 over 0.5s, then unmount.
- **Sound:** calls the new `playHitbox()` **instead of** the existing
  `playClick()` for `data-hitbox` elements specifically — the delegated
  `pointerdown` listener in `audio.ts` already fires `playClick()` for *any*
  `a, button`, so `HitboxLayer` marks the event as handled (`event
  .stopPropagation()` is insufficient since both listeners sit on
  `document`; instead `audio.ts`'s handler checks `closest('[data-hitbox]')`
  first and defers to nothing — see 4.3) to avoid a double-sound on the same
  click.
- Wired to: nav links, hero CTAs, contact links, gaming pill badges — exactly
  the handoff's list, via the `data-hitbox` attribute on those elements only.

### 4.3 Sound: `playHitbox()`

Added to `audio.ts` alongside the existing `playClick`/`playNote`. A live
`OscillatorNode` (not a rendered buffer like the Karplus-Strong notes — a
frequency sweep is naturally just oscillator automation): square wave,
frequency ramped **880Hz → 220Hz over 90ms**, gain ramped down over the same
window for a fast decay. Created lazily on first user gesture, same
`AudioContext` reuse as the rest of the module.

`audio.ts`'s existing delegated `pointerdown` handler (`initAudio`) gains one
line: if `target.closest('[data-hitbox]')`, call nothing (defer entirely to
`HitboxLayer`'s own listener, which calls `playHitbox()`); otherwise, existing
`playClick()` behavior for every other `a, button` is unchanged. This keeps
`audio.ts` as the single owner of "what sound plays for this click" and avoids
two independent listeners racing to decide.

### 4.4 Magnetic buttons

`src/lib/magnetic.ts` — `useMagnetic(strengthX = 0.25, strengthY = 0.35)`
returns a ref and a Framer `style` object: on `pointermove` within the
element, `translate(dx*strengthX, dy*strengthY)` from center, no transition
while moving; on `pointerleave`, springs back over 0.5s using the existing
`EASE` constant from `lib/motion.ts`. Used by hero CTAs and the 3 contact
links — the only two places the handoff specifies it.

### 4.5 Repel text

`RepelText.tsx` replaces the character-rendering half of
`DragonCursorText.tsx`. Same per-character layout (`computeCharacterLayout`,
unchanged) and same `falloff()` push formula (unchanged), but:

- Radius **64px**, matching the handoff (was 80px for the dragon).
- Driven by the shared `useLerpedPointer()` raw position (§4.1) converted to
  container-relative coordinates on `pointermove`, instead of the dragon's
  scripted flight `x`/`y`.
- No `showDecorative` phase gating — the repel layer is always live on
  fine-pointer/no-reduced-motion devices, springing back to rest on
  `pointerleave` from the container (reusing the existing radius-based
  falloff, which already returns 0 outside the radius — nothing extra needed
  for "springs back on mouse-leave", the spring naturally relaxes once the
  pointer is far enough away or the leave handler zeroes the target).

## 5. Section-by-section

### 5.1 Hero

- Giant background wordmark "THINK" (hardcoded, see §2), `min(30vw, 340px)`,
  Bricolage Grotesque 800, `oklch(90% 0.005 260 / 0.55)`. Parallax via
  `useTransform(scrollY, ...)`: `translateY = top * 0.18 * MOTION_ENERGY`.
- Headline reveal keeps the existing `staggerPhrase`/`fadeUp`/`EASE` machinery
  in `lib/motion.ts` — already matches the handoff's cubic-bezier and timing.
- Right column: `hero-processor.png` (already in `src/assets/`) replaces
  `NetworkGraphic`, parallaxing opposite the wordmark (`top * -0.08 *
  MOTION_ENERGY`).
- CTAs gain `useMagnetic()` + `data-hitbox`.
- Bottom-center scroll cue: 1px×22px line, 8px tick, `scrollTick` keyframes
  (new, in `index.css`), 1.8s loop, skipped under reduced motion.

### 5.2 About (pinned)

- Outer wrapper `height: 220vh`; inner `position: sticky; top: 0; height:
  100vh; overflow: hidden`; `grid-template-columns: 120px 1fr`.
- Left rail: vertical "About — Pinned" label, 2px progress track filling
  bottom-to-top, live percentage. Progress from the new `pinProgress.ts`:
  `clamp(-outerRect.top, 0, outerHeight - viewportHeight) / (outerHeight -
  viewportHeight)`, wired through `useScroll({ target: outerRef })`.
- Right content: `RepelText` (§4.5) over the existing About copy (unchanged,
  verbatim), then the existing `StatGauge` row, now count-up-driven by
  `pinProgress` crossing **30%** (start) to **85%** (finish) via
  `useTransform`, replacing the dragon's burn-on-flight-end trigger.
- The dragon's scorch visual, `DragonFilters`, and stat "burn" concept are
  dropped entirely — count-up alone carries the stat reveal now.

### 5.3 TwinLab

Real change, not additive: currently `bg-[var(--color-bg-subtle)]` (light).
Becomes the one fully inverted section — `oklch(14% 0.005 260)` bg,
`oklch(98% 0.003 260)` fg, fixed values (not the removed dark media query).
Adds the bleeding "TWIN" wordmark (`opacity: 0.05`, top-right bleed). Existing
`IntersectionObserver`-triggered fade+slide for quote/body is kept as-is — it
already matches the handoff's threshold-0.15-fires-once behavior.

### 5.4 Work (pinned horizontal rail)

Full rewrite of `ProjectsSection`. Outer wrapper height set at runtime:
`100vh + (trackScrollWidth - viewportWidth)` (measured via `ResizeObserver` on
the track, same pattern the dragon code used for text remeasurement). Inner
sticky viewport (`100vh`, `overflow: hidden`) holds a flex row of cards that
translateX as `pinProgress` advances through that extra scroll budget. `
PROJECTS` data (7 entries, `content/data.ts`) reused verbatim — already
matches the handoff's card count and copy.

### 5.5 Experience / Skills

Both already close to spec. Experience: list max-width 768px → 820px, no other
changes. Skills: no functional changes — `GRID_STAGGER` (80ms) already matches
the handoff's per-column stagger exactly.

### 5.6 Off the clock (new)

New `OffTheClockSection.tsx`, registered in `sections.ts` between `skills` and
`contact`. 3-card grid, each card rotated (-1.5°/1°/-0.5°):

1. **Guitar** — "Lead Guitarist" / "Firaaq", 5 bars with `eqBar` keyframes
   (new, `index.css`), staggered delays, **always running** (not
   hover-gated) — matches the handoff explicitly.
2. **Cars** — "Mazda RX-7", reuses the existing `src/assets/rx7-top.png`
   (freed up by retiring `ScrollCar`). 3D tilt via `perspective(600px)
   rotateX/rotateY` following the cursor (shared `useLerpedPointer()`),
   springs back to resting rotation on `pointerleave`.
3. **Gaming** — "Since I was a kid", 3 pill badges (Red Dead Redemption 2,
   Counter-Strike 2, Minecraft), each `data-hitbox`, "Click one." hint.

### 5.7 Contact / Footer

`data-hitbox` + `useMagnetic()` on the 3 links. Heading fade-up on
scroll-into-view — currently bare `<footer>`, not wrapped in `Section`; kept
bare since Footer's layout already deviates intentionally (full-width divider,
not the standard `Section` grid).

## 6. Design tokens

Colors: the handoff's OKLCH values already match the existing `index.css`
token system almost exactly (`bg`, `bg-subtle`, `fg`, `fg-muted`, `border`,
`primary-500` are already defined with the same values). No palette rework
needed beyond removing the dark media-query block (§2) and fixing TwinLab's
dark values (§5.3). Fonts: Bricolage Grotesque (700/800) + Inter (400/500/600)
via Google Fonts `<link>` in `index.html` — the current `system-ui` stack in
`index.css` was explicitly left as "not yet decided," so this resolves that.
Radius/motion-easing tokens are unchanged (`radius-sm/md/lg` and `EASE` in
`lib/motion.ts` already match the handoff's values).

`MOTION_ENERGY = 1` (new constant in `lib/motion.ts`) multiplies: parallax
distance, magnetic-pull distance, car-tilt rotation, repel-text push strength,
and hitbox particle count/spread — one knob, hardcoded, not exposed as UI
(§2).

## 7. Reduced motion

Carried over as a hard requirement from the handoff:

- Parallax and cursor-follow `useTransform` chains render at their resting
  value (checked via `useReducedMotion()`, same guard already used
  throughout the codebase).
- `CustomCursor` and `HitboxLayer`'s steps(3) ring never mount; native cursor
  and default hover states apply instead.
- All entrance keyframes (`scrollTick`, `eqBar`, stagger reveals) render at
  rest immediately — `eqBar` in particular still needs a static (non-animated)
  bar-height fallback so the guitar card isn't empty under reduced motion.
- Pin-progress (About, Work rail) still tracks scroll position — dropping it
  would remove information (the rail's cards) rather than motion, same
  reasoning the ScrollCar spec used for keeping its position tracking under
  reduced motion.

## 8. Testing

Following the existing convention (`vite.config.ts` runs tests under
`node`, no jsdom — pure logic only, no component tests):

- `pinProgress.ts` — clamp behavior at both ends, correct proportional value
  mid-scroll, division-by-zero guard when `outerHeight === viewportHeight`.
- `falloff.ts`/`characterLayout.ts` — existing tests move unchanged.
- `audio.test.ts` — extended with `playHitbox` assertions in the same style
  as the existing Karplus-Strong buffer checks (bounded amplitude, decays
  rather than grows).

## 9. Rollout phasing (for the implementation plan)

Interaction layer first — `pointer.ts`, `CustomCursor`, `HitboxLayer`,
`playHitbox`, `magnetic.ts` — since every later phase depends on
`data-hitbox` and the shared pointer tracker existing. Then section-by-section
in handoff order: Hero → About (incl. `RepelText` extraction) → TwinLab →
Work rail → Experience/Skills touch-ups → Off the clock → Footer. Each phase
independently shippable and reviewable; dragon-cursor and ScrollCar deletion
happens in the same commit as the phase that supersedes them (dragon files
removed when `RepelText` extraction lands in the About phase; `ScrollCar`
removed when the interaction-layer phase lands, since that's when
`App.tsx`'s layout reservation changes).

## 10. Out of scope

- Live `accentColor`/`motionEnergy`/`heroWord` switcher UI (§2) — hardcoded
  constants instead.
- System dark mode outside TwinLab (§2) — dropped entirely.
- Replacing `playNote`'s synthesis or the click/hitbox sounds with recorded
  audio — unchanged from the existing spec's stance, same interface either
  way.
- Touch/coarse-pointer equivalents for the cursor-follow effects (tilt,
  repel, custom cursor) — the handoff specifies these are pointer-only and
  fall back to native/static behavior on touch, which is preserved as-is.
