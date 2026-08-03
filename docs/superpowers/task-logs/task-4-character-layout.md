# Task 4: Character layout via Pretext

**Goal:** Compute the exact `{ line, x, y }` position of every character in
the About paragraph, as the geometric foundation the repel effect animates
from. `@chenglou/pretext` gives line-level layout (which text lands on
which line, and that line's width) — not per-character coordinates — so
this task derives per-character x-offsets on top of it.

**What was achieved:** `computeCharacterLayout(text, font, maxWidth,
lineHeight)` runs Pretext's `prepareWithSegments`/`layoutWithLines` to get
line breaks, then walks each line's text grapheme-by-grapheme
(`Intl.Segmenter(granularity: 'grapheme')`, so multi-byte characters and
emoji are handled correctly, not split mid-character), measuring each
grapheme's width with a single offscreen `<canvas>` 2D context
(`measureText`). This is a plain text-metrics call — it doesn't touch DOM
layout/reflow, which is the whole reason Pretext exists as a canvas-based
font engine rather than reading real DOM geometry.

**What to expect:** No visible UI change yet — this is a pure data function
with no component wiring. It returns an array of `{ char, line, x, y }`
objects; `x` increases across each line, `y` increases by `lineHeight` per
line. This becomes visible once Task 7's `DragonCursorText` renders one
`motion.span` per returned character.

**Files touched:**
- `src/components/dragon-cursor/characterLayout.ts` — `PositionedChar`
  type + `computeCharacterLayout`
- `package.json` / `bun.lock` — added `@chenglou/pretext@0.0.8`

**Commands to run:**
```bash
bun run typecheck   # confirms Pretext's real type signatures match usage
bun run build        # confirms it bundles cleanly
```

**Open item:** this task's actual runtime output (the console.log check the
plan specifies) hasn't been visually confirmed in a live browser yet — the
`claude-in-chrome` browser extension wasn't connected in this environment.
Verified instead by checking Pretext's real `.d.ts` files match the
function's assumptions exactly, plus a clean typecheck/build. Bundle this
with Task 2's deferred dark-mode visual check into one real browser pass
before shipping. Commit: `0af0e47`.
