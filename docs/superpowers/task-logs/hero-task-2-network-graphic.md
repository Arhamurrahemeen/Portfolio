# Hero Task 2: Network graphic

**Goal:** Build the Hero's one deliberate visual accent — an abstract
node-and-edge sensor network graphic (the direction confirmed via the
visual-companion brainstorming session) — as a self-contained,
non-interactive SVG component.

**What was achieved:** `NetworkGraphic` renders 6 fixed nodes and 7 edges
(one node in the accent color, representing the monitored asset), with
edges drawing in via animated `pathLength` and nodes popping in via a
spring, sequenced so the accent node lands last as the visual payoff.
An explicit `reduceMotion` prop short-circuits both animations to their
final state instantly — this was a deliberate, tested requirement (not
left to `MotionConfig` alone), since the earlier Dragon Cursor feature
already taught this codebase that "should just work" animation
assumptions need actual verification.

Fixed during the whole-branch review: edges switched from `<motion.line>`
to `<motion.path>` (cross-browser `pathLength` support), stagger timing
moved to named constants, and the draw duration switched from a stray
`0.4` to the shared `DURATION.base` token.

**What to expect:** No visible change on its own until Task 11 wires it
into the actual Hero layout — this component just exists, unconsumed,
until then.

**Files touched:**
- `src/components/hero/NetworkGraphic.tsx` — new

**Commands to run:**
```bash
bun run typecheck
bun run build
```

Commit: `6aaa092` (later amended by the fix round, `7bdf4a2`/`45009a1`).
