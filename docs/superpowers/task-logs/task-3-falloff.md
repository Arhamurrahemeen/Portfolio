# Task 3: `falloff` pure function (TDD)

**Goal:** Write the one piece of real branching logic in the whole Dragon
Cursor feature — the distance-to-repel-strength falloff curve — as an
isolated, unit-testable pure function, before any component wires it up to
the pointer/cursor.

**What was achieved:** `falloff(distance, { radius, strength })` returns full
`strength` at distance 0, linearly decreases to 0 at the radius edge, and
stays 0 beyond it. Built test-first: wrote the 4 failing tests, watched them
fail with "Cannot find module", then implemented the function and watched
all 4 pass.

**What to expect:** No visible change yet — this is a standalone function
with no UI wiring. It becomes visible once Task 7 wires it into the
`Character` component's per-character repel offset.

**Files touched:**
- `src/components/dragon-cursor/falloff.ts` — the function + `FalloffOptions`
  type
- `src/components/dragon-cursor/falloff.test.ts` — 4 vitest cases: full
  strength at 0, zero at the radius edge, zero beyond the radius, monotonic
  decrease in between

**Commands to run:**
```bash
bun run test   # runs the vitest suite, expect "4 passed"
```

Commit: `b8ac711`.
