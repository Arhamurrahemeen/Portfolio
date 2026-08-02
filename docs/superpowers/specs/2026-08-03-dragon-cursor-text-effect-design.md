# Dragon Cursor Text Effect — Design Spec

**Date:** 2026-08-03
**Status:** Approved, pending implementation plan

## Context

Portfolio project stack: Bun + Hono + tRPC (backend/runtime), React + Vite +
Tailwind CSS (frontend), Framer Motion (all animation), components sourced
from 21st.dev where useful. Design tokens, component anatomy, and motion
conventions are governed by the `portfolio-design-system` skill
(`~/.claude/skills/portfolio-design-system/`) — this feature must stay
consistent with that system (spacing/color tokens, `MotionConfig
reducedMotion="user"` at the app root, etc.).

Visual reference: a screenshot from an Instagram reel showing an illuminated
-manuscript-style page where an ornate dragon illustration acts as the mouse
cursor, drawn on top of body text. The reference is credited to `@Riyvir` on
Instagram — it is someone else's original artwork and **must not** be copied
into this project. See "Assets" below.

## Goal

A custom cursor effect scoped to the portfolio's About/bio section (the
site's text-heavy column): the system cursor is replaced by an SVG creature
graphic while the pointer is inside that section, and individual characters
of the paragraph radially repel away from the cursor's live position,
snapping back to their resting layout as the cursor moves away.

## Non-goals

- Not a site-wide custom cursor — everywhere else on the site uses the
  normal system cursor.
- Not shipping final artwork — the dragon graphic is a placeholder shape for
  this iteration (see Assets).
- Not a generic reusable "text distortion effects" library. This is one
  component (`DragonCursorText`) scoped to the About section; don't build
  configurability for hypothetical other effects/sections that don't exist
  yet (YAGNI). If it's reused later, generalize then.

## Architecture

`DragonCursorText` wraps the About paragraph and renders two layers sharing
the same box:

1. **Real text layer** — the actual `<p>` with real text, always present in
   the DOM. This is what screen readers announce and what text
   selection/copy-paste operate against, regardless of animation state.
2. **Decorative layer** — Pretext computes each character's exact `{ line,
   x, y }`; rendered as absolutely-positioned `motion.span` elements on top
   of the real text, `aria-hidden="true"` and `pointer-events: none` so it
   never intercepts clicks or text selection.

At rest, the decorative layer is invisible (`opacity: 0`) and the real text
is what's visible and interactive. When the pointer enters the container,
the two layers crossfade: real text fades to `opacity: 0` (still in the DOM
and still announced — opacity doesn't remove anything from the
accessibility tree), decorative layer fades to `opacity: 1` and starts
reacting to the cursor. Leaving the container reverses the crossfade and
eases every character back to its resting position.

## Data flow & interaction mechanics

1. **Layout pass** — on mount, and on debounced resize/font-load (~150ms
   debounce), run Pretext (`prepareWithSegments`/`layoutWithLines`) against
   the paragraph's text, the container's measured width, and the computed
   font string, producing `{ char, line, x, y }` for every character. Stored
   in a ref (not React state) — it doesn't need to trigger re-renders, only
   the crossfade/hover state does.
2. **Pointer tracking** — one `pointermove` listener on the container
   updates a pair of Framer Motion `useMotionValue`s (`mouseX`, `mouseY`).
   This bypasses React re-render entirely, so performance doesn't depend on
   paragraph length.
3. **Per-character repulsion** — each decorative span computes its live
   offset via `useTransform`, combining its static Pretext position with
   live distance to `(mouseX, mouseY)`:
   - Inside a fixed radius (default 80px, tune visually during
     implementation): `offset = direction_away_from_cursor * strength *
     falloff(distance)`, where `falloff` is linear from full strength at
     distance 0 to zero at the radius edge.
   - Outside the radius: `offset = 0`. Framer Motion's spring transition
     handles the snap-back easing automatically — no manual animate-out
     logic.
4. **Cursor swap** — within the same container: CSS `cursor: none`; a
   `motion.div` holding the dragon SVG is positioned at `(mouseX, mouseY)`
   and rendered only while the pointer is inside the container's bounds.
   Leaving the container restores the default system cursor and hides the
   dragon graphic.

The distance→offset falloff function is the one piece of real branching
logic in this feature; everything else is Pretext output, Framer Motion
primitives, and CSS.

## Edge cases & accessibility

- **Touch / no fine pointer** — the whole feature is gated behind
  `@media (hover: hover) and (pointer: fine)`. On touch devices the real
  text simply displays normally: no dragon cursor, no repel, no crossfade.
- **`prefers-reduced-motion`** — the app already wraps its tree in Framer
  Motion's `<MotionConfig reducedMotion="user">` per the design-system
  skill's motion conventions. For this feature specifically, reduced motion
  disables the cursor-swap and crossfade entirely (not just dampens them) —
  plain static text, normal system cursor. A cursor-hijacking effect is
  exactly the kind of interaction reduced-motion users expect to be fully
  opted out of, not softened.
- **Resize / font load** — debounced (~150ms) re-run of the Pretext layout
  pass; decorative spans re-position without visual disruption, independent
  of crossfade/hover state.

## Assets

The dragon graphic is a **placeholder shape** for this iteration (e.g. a
plain SVG silhouette) so the mechanic can be built and tested now. The
referenced screenshot's artwork (`@Riyvir`, Instagram) is copyrighted to its
creator and must not be used directly. Before shipping to production, the
placeholder must be replaced with either commissioned/licensed original
artwork or an illustration created specifically for this project — this is
an explicit open item, not a blocker to implementation.

## Testing / verification plan

- **Unit test**: the distance→offset falloff function, in isolation (no
  DOM/browser needed) — assert 0 at/beyond the radius, max strength at
  distance 0, monotonic decrease in between.
- **Manual browser verification**: run the dev server, confirm in the About
  section — repel/snap-back feels right at the chosen radius/strength,
  crossfade transitions cleanly on enter/leave, `prefers-reduced-motion`
  fully disables the effect, and touch/coarse-pointer devices never
  activate it. This is an interactive visual feature; a real browser check
  is the actual verification, not just the unit test.

## Open items (TBD, not blockers)

- Final dragon artwork source (commission vs. in-house original).
- Exact repel radius and strength values — default 80px radius proposed
  above, to be tuned visually once the effect is running.
