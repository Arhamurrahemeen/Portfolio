# Content build-out — review notes worth keeping

Companion to `docs/superpowers/plans/2026-08-05-portfolio-content-buildout.md`.
Read before extending the sections or adding the car/audio layers.

## The one finding that was rejected — don't re-litigate it

A reviewer raised a **Critical**: "the plain `<div className='grid'>` in
`SkillsSection.tsx` breaks Framer Motion's `staggerChildren`, because the
domain `motion.div`s are grandchildren rather than direct children."

**This is false.** Verified in `framer-motion.dev.js`:

- `useVisualElement` sources `parent` from `useContext(MotionContext)`, and the
  only `MotionContext.Provider` lives inside `MotionDOMComponent` — a plain
  `<div>` never enters that chain.
- `getClosestVariantNode()` walks that same chain, so it skips straight past
  plain DOM to the nearest motion ancestor.
- `calcChildStagger` orders children via `compareDocumentPosition`, so even
  mixed nesting staggers in visual order.

The same clearance covers `ProjectsSection`'s grid `<div>` and
`ExperienceSection`'s `<ol>`. **Do not convert intermediate wrappers into
motion components** — it adds nodes and fixes nothing.

## Known limitations (accepted, not bugs to "fix" blindly)

- **Scroll-reveal is `once: true`.** Deep-linking to `#contact` leaves the
  sections you skipped past unrevealed until you scroll back through them.
  That is how scroll-reveal works; they do reveal on scroll.
- **Project cards are not interactive.** No project has an `href` yet, so
  `ProjectCard` is a plain `motion.div`. The comment above it documents exactly
  what to restore when repo links land — link wrapper, `whileHover`/`whileTap`
  with `SPRING_SNAPPY`, and the focus ring. A focus ring on a non-focusable
  div is a lie, which is why it was removed rather than left in place.
- **The nav needs its bottom-of-document guard.** The observer's
  `-20%/-70%` rootMargin means the last section can never reach the trigger
  band at maximum scroll, so `Contact` would never activate. The guard in
  `Nav.tsx` handles it. Widening `rootMargin` does not.

## Two traps worth remembering

**Testing this UI with programmatic scroll gives false results.** Calling
`window.scrollTo(...)` from the Chrome extension's isolated world moves the
page but does not fire scroll events or trigger IntersectionObserver
recalculation — the nav appears frozen. Every "the nav is broken" reading
during verification was this artifact. Use real scroll/key input, and read
state from the DOM rather than screenshots, which routinely catch reveal
animations mid-flight and show blank regions that are about to render.

**The accent token is theme-split for contrast, not for looks.**
`--color-accent-text` resolves to `accent-600` in light (5.19:1) and
`accent-500` in dark (5.42:1). Collapsing it to a single value fails WCAG AA
in one theme or the other — that regression was shipped once during the fix
wave and caught on re-review. `--color-accent-500` remains correct for
non-text uses such as the TwinLab border.
