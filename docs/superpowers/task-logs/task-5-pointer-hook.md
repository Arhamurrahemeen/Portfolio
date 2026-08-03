# Task 5: Pointer tracking hook

**Goal:** Track the live pointer position inside the About section's
container without triggering React re-renders on every mouse move — the
repel effect needs to react at 60fps, so position updates have to bypass
React's render cycle entirely.

**What was achieved:** `usePointerRepulsion(containerRef)` returns two
Framer Motion `useMotionValue`s (`mouseX`, `mouseY`) that update directly
from a native `pointermove` listener, plus an `active` boolean flag that
flips true/false on `pointerenter`/`pointerleave`. The whole hook is a
no-op if the device doesn't match `(hover: hover) and (pointer: fine)` —
touch and coarse-pointer devices never attach any listeners, so the effect
simply doesn't exist for them.

**What to expect:** No visible behavior yet on its own — this hook has no
consumer until Task 7 wires it into `DragonCursorText`/`DragonCursor`. It's
event wiring, not display logic, so there's nothing to unit test; the plan
defers verification to the Task 7 integration where the effect becomes
visible and interactive.

**Files touched:**
- `src/components/dragon-cursor/usePointerRepulsion.ts` — the hook +
  `PointerRepulsion` interface

**Commands to run:**
```bash
bun run typecheck   # confirms the hook's types are sound
bun run build         # confirms it bundles cleanly (currently unused/
                        # tree-shaken out until Task 7 imports it)
```

Commit: `6e84fa9`.
