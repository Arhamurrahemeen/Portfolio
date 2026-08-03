# Task 6: Dragon cursor graphic

**Goal:** Build the visual cursor-replacement graphic itself, decoupled
from the pointer-tracking logic (Task 5) so the placeholder shape can later
be swapped for real commissioned artwork without touching any positioning
code.

**What was achieved:** `DragonSvgPlaceholder` is a plain diamond-path SVG
(48x48, `aria-hidden`) styled with the project's design tokens
(`--color-accent-500` fill, `--color-neutral-900` stroke) rather than a raw
hex value — this is explicitly a stand-in shape, not final art (see the
design spec's copyright note on the `@Riyvir` reference image). `DragonCursor`
wraps it in a `motion.div` positioned via `useTransform` on the `mouseX`/
`mouseY` motion values from Task 5's hook, fading in/out over 150ms based
on a `visible` prop.

**What to expect:** No visible behavior yet on its own — `DragonCursor`
needs a positioning container and the pointer hook wired together, which
happens in Task 7. Once integrated, hovering the About section will show
this diamond shape following the cursor instead of the system pointer.

**Files touched:**
- `src/components/dragon-cursor/DragonSvgPlaceholder.tsx` — the shape
- `src/components/dragon-cursor/DragonCursor.tsx` — positioning/fade wrapper

**Commands to run:**
```bash
bun run typecheck   # confirms prop types line up with Task 5's hook
bun run build         # confirms it bundles cleanly
```

**Note:** this is a placeholder shape only — replacing it with licensed or
commissioned original artwork is an explicit open item from the design
spec, not a blocker to the current plan. Commit: `854d3d2`.
