# Task 7: DragonCursorText — full integration

**Goal:** Wire everything built in Tasks 3-6 together into the actual
feature: a component that shows plain accessible text at rest, and on
pointer-enter, crossfades to a decorative layer where individual characters
repel away from a dragon-shaped cursor and spring back as it moves away.

**What was achieved:** `DragonCursorText` renders two layers sharing one
container:
- A real `<p>` with the actual text — always in the DOM, always what
  screen readers announce and what text selection operates on.
- A `aria-hidden="true"`, `pointer-events: none` decorative layer of
  absolutely-positioned `motion.span` characters (from Task 4's
  `computeCharacterLayout`), each one pushed away from the live pointer
  position (Task 5's `usePointerRepulsion`) using Task 3's `falloff` curve,
  then eased with a Framer Motion spring (`stiffness: 300, damping: 20`) so
  it snaps back smoothly rather than instantly.

The two layers crossfade via opacity on pointer enter/leave — real text
fades out, decorative layer fades in, and vice versa. `cursor: none` is set
on the container only while the decorative layer is active, and Task 6's
`DragonCursor` renders the placeholder dragon shape tracking the pointer.
The whole effect is skipped entirely (not just dampened) if
`prefers-reduced-motion: reduce` is set, checked once on mount.

**What to expect:** Loading the page shows plain readable text with the
normal system cursor. Moving the mouse into the text: the system cursor
disappears, the placeholder dragon shape appears and follows the pointer,
and nearby characters shift away from it, with the effect fading out
toward a fixed radius. Moving out: text crossfades back, dragon disappears,
characters ease back to rest.

**Files touched:**
- `src/components/dragon-cursor/DragonCursorText.tsx` — the component
- `src/App.tsx` — temporarily replaced with a test harness rendering
  `<DragonCursorText>` with sample copy (uncommitted — Task 8 replaces this
  with the real About-section wiring)

**Commands to run:**
```bash
bun run typecheck   # confirms the whole wiring compiles
bun run build         # confirms it bundles cleanly
bun run dev            # manual check — see verification gap below
```

**Verification gap — read before treating this as fully done:** the
browser-based manual checks this task calls for (hover repel feel,
crossfade smoothness, reduced-motion actually disabling the effect,
touch/coarse-pointer devices never activating it, text selection still
working through the decorative layer) have **not** been performed — no
connected browser was available in this environment. Only static checks
(TypeScript compiles, production build succeeds, code matches the intended
design by inspection) have happened. This is the flagship interactive
feature of the whole plan — do a real visual pass in an actual browser
before considering it shippable. Commit: `4984ed7`.
