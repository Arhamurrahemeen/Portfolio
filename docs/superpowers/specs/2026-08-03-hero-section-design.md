# Hero Section — Design Spec

**Date:** 2026-08-03
**Status:** Approved, pending implementation plan

## Context

Portfolio project stack: Bun + React + Vite + TypeScript + Tailwind CSS v4
+ Framer Motion, design tokens and motion conventions governed by the
`portfolio-design-system` skill (`~/.claude/skills/portfolio-design-system/`),
including the newly added `references/personality.md` (rhythm/dashboard/
tactile-snap conventions expressing Arham's music/car/gaming interests as
an ambient design feel, not a listed section). Only the About section
(Dragon Cursor text-repel effect) exists in the codebase so far, rendered
via `AboutSection.tsx` inside `App.tsx`.

Confirmed direction from prior discussion (not re-litigated here):
audience is general personal brand (not recruiter-only or investor-only);
TwinLab/OmniteX is the flagship venture and gets large, dedicated
hero-level treatment; Arham's personal life (guitar/Firaaq band, gaming,
cars, art) is expressed through motion/visual conventions, not a
dedicated "hobbies" section.

## Goal

The Hero is the first thing a visitor sees: a personal-identity-led
headline (Arham as builder, not TwinLab as the literal first words),
immediately backed by a one-line TwinLab support statement, two CTAs, and
a single restrained visual accent — an abstract sensor/network graphic —
that ties the page to Arham's actual domain (digital twins, embedded
systems, IIoT) instead of a generic hero illustration or stock photo.

## Non-goals

- Not a full site nav bar — that's a separate component/decision, out of
  scope here.
- Not building the Projects/TwinLab showcase section — both Hero CTAs
  target the existing `#about` section for now; retargeting one of them to
  a dedicated Projects/TwinLab section is a future change, not part of
  this spec.
- Not reusing the Dragon Cursor's pointer-repel interaction here — the
  About section is this site's one signature interactive moment; the
  Hero's graphic is deliberately non-interactive so it doesn't compete
  with or dilute that.

## Content

- **Eyebrow** (small, optional-weight): "Founder, OmniteX"
- **Headline** (largest type step): "I build the intelligence behind
  machines that think."
- **Support line** (one sentence, ties headline to TwinLab): "Right now,
  that's TwinLab — industrial digital twins for factories that can't
  afford downtime."
- **CTAs:** "View TwinLab" and "See my work" — both anchor-scroll to
  `#about`.

## Visual design

Asymmetric two-column layout on desktop: text block left (~55-60% width),
network graphic right (~40-45% width). Hero fills close to full viewport
height via `min-height` (not a fixed `height`, so it never clips if the
headline wraps to an extra line at narrow-but-not-mobile widths).

The graphic: a hand-authored inline SVG of nodes connected by thin edges
(sensor/network motif), styled with the project's real neutral/accent
tokens — most nodes and edges in a neutral gray, one node in
`--color-accent-500` representing the monitored asset. Static composition
(fixed node positions), not procedurally generated or pointer-reactive.

## Motion

Content (eyebrow → headline → support line → CTAs) enters using
`personality.md`'s `staggerPhrase` variant (0.12s child stagger, 0.05s
initial delay) rather than the plain grid `staggerContainer` — this is a
phrase-like sequence, not a list. `initial="hidden" animate="visible"`
(mounts already in view, not scroll-triggered, matching `motion.md`'s
existing Hero entrance convention).

The graphic animates in after the text/CTA sequence completes, not
simultaneously with it:
- Edges: animated `pathLength` (0→1, duration-based ease), drawing each
  connection in sequence.
- Nodes: spring-based scale/opacity pop-in, using `personality.md`'s
  `SPRING_SNAPPY` token, appearing as their connecting edges resolve.
- The accent node (monitored asset) is last in the sequence — the payoff.

**Reduced motion:** the app already wraps its tree in
`<MotionConfig reducedMotion="user">`. This reliably neutralizes
transform-based animation (the text stagger, node scale/opacity), but
`pathLength` is a plain animated SVG attribute, not a transform — **this
must be explicitly verified during implementation, not assumed.** If
`reducedMotion="user"` does not suppress the `pathLength` draw-in
automatically, the graphic needs an explicit reduced-motion branch that
renders fully-drawn/static immediately instead of animating. Unlike the
Dragon Cursor (fully disabled for reduced-motion users because it's a
persistent interaction), this Hero entrance is a one-time page-load
reveal — the correct reduced-motion behavior is "show it instantly,
un-animated," not "never show the graphic."

## Responsive behavior

- Below Tailwind's `lg` breakpoint: layout stacks to a single column —
  text first, graphic below at a reduced size. The graphic is never
  hidden outright; it's the one deliberate visual accent, so it stays
  present at every viewport width, just smaller on narrow screens.
- Headline uses responsive type steps from `design-tokens.md`'s scale
  (smaller on mobile, largest on desktop) rather than one fixed size.

## Testing / verification plan

- **Build/typecheck**: `bun run typecheck` and `bun run build` clean, as
  with every prior task this session.
- **Manual browser verification** (this is an entrance-animation and
  layout feature — a real browser check is the actual verification):
  - Desktop viewport: confirm two-column layout, phrase-timed text
    entrance, node-by-node graphic draw-in with the accent node landing
    last.
  - Narrow/mobile viewport: confirm the stack order (text, then graphic)
    and that the graphic remains visible at a smaller size.
  - `prefers-reduced-motion` enabled: confirm text appears instantly
    (no stagger), and specifically confirm whether the graphic's
    `pathLength` animation is suppressed automatically or needs the
    explicit static fallback — this is an open verification item, not an
    assumed pass.
  - Both CTAs scroll to the About section correctly.

## Open items (TBD, not blockers)

- Whether `MotionConfig reducedMotion="user"` suppresses `pathLength`
  animation automatically, or whether an explicit fallback branch is
  needed — to be determined during implementation via actual testing.
- CTA destinations will need updating once a real Projects/TwinLab
  section exists — both currently point to `#about` by design, not by
  oversight.
