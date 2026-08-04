# Hero fix round: whole-branch review findings

**Goal:** Address the findings from the final whole-branch review of the
Hero plan (dispatched on Opus 5, given the volume of the codebase at that
point) before considering the feature done.

**What was found:**

1. **Network graphic oversized on mobile.** The graphic's wrapper had no
   width constraint below the `lg` breakpoint, so it rendered ~2.3x larger
   than on desktop instead of the spec's required "reduced size."
2. **Graphic entrance overlapped the text entrance.** `GRAPHIC_START_DELAY`
   was a guessed `0.6s` literal; once the headline correctly used
   `DURATION.slow` (0.8s), the text phrase actually finished at ~0.97s —
   after the graphic had already started.
3. **`SPRING_SNAPPY` wasn't actually a spring at runtime.** It was missing
   `type: 'spring'`. Framer Motion only resolves `stiffness`/`damping` as
   spring physics through `useSpring()` (which reads them directly) or
   when `type` says so explicitly — passed as a bare `transition` prop
   without `type`, it silently fell back to a 300ms tween. This bug
   originated in the `personality.md` design-system doc itself, not just
   this implementation, and is fixed there too.
4. **Inconsistent reduced-motion pattern.** `HeroSection` hand-rolled the
   same `window.matchMedia(...)` check the Dragon Cursor feature already
   used, which `motion.md` explicitly documents against (it specifies
   framer-motion's `useReducedMotion()` hook instead). Confirmed with the
   user directly whether to fix Dragon Cursor's copy too (touching
   already-shipped code from a different completed plan) — decision was
   yes, fix both for consistency.

**What was achieved:** All four fixed directly, plus several bundled
minor fixes: named the graphic's stagger constants, switched
`<motion.line>` to `<motion.path>` for cross-browser `pathLength` safety,
replaced a stray `0.4` duration with the shared `DURATION.base` token,
added focus-visible rings to the CTAs (a `components.md` requirement that
had been missed), added `prefers-reduced-motion`-gated smooth scrolling,
and stopped force-uppercasing "OmniteX" in the eyebrow (was mangling the
brand's stylized capital X). A scoped re-review confirmed all fixes landed
correctly and caught one more trivial issue (`fill="none"` missing on the
graphic's edges — currently a no-op, but a latent footgun if the edges
were ever changed from straight lines to curves), fixed immediately after.

**What to expect:** The Hero now renders the graphic at a visibly smaller
size on narrow viewports, the graphic's entrance clearly follows the text
settling rather than overlapping it, CTA/node animations have genuine
spring physics (a noticeable "snap" rather than a generic ease), and the
eyebrow reads "Founder, OmniteX" with the brand capitalization intact.

**Files touched:**
- `src/lib/motion.ts`
- `src/components/hero/HeroSection.tsx`
- `src/components/hero/NetworkGraphic.tsx`
- `src/components/dragon-cursor/DragonCursorText.tsx` (reduced-motion
  consistency fix, touching the already-shipped Dragon Cursor feature)
- `src/index.css` (smooth scroll)
- `~/.claude/skills/portfolio-design-system/references/personality.md`
  (the `SPRING_SNAPPY`/`SPRING_SMOOTH` definitions, fixed at the source)

**Commands to run:**
```bash
bun run typecheck
bun run test
bun run build
bun run dev
```

**Deferred, not fixed (adjudicated as non-blocking):** `DragonCursor.tsx`'s
inline `duration: 0.15` and `DragonCursorText`'s own `SPRING` constant
were not migrated to import from `lib/motion.ts` — that would be a full
motion-token consolidation across the Dragon Cursor feature, beyond the
specific reduced-motion consistency fix the user approved. A future pass
could pick this up.

Commits: `7bdf4a2`, `45009a1`.
