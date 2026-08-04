# Hero Task 3: HeroSection component

**Goal:** Compose the actual Hero content — eyebrow, personal-identity
headline, TwinLab support line, two CTAs — with the network graphic into
the final asymmetric responsive layout.

**What was achieved:** `HeroSection` renders the text as a `staggerPhrase`
sequence (a deliberately different, wider stagger timing than the plain
grid `staggerContainer` used elsewhere, since this is a phrase-like
sequence, not a list) alongside `NetworkGraphic` in a two-column grid that
collapses to one column below the `lg` breakpoint. CTAs get the tactile
spring hover/tap treatment.

**What to expect:** Loading the site now shows a real Hero above the
About section — the headline "I build the intelligence behind machines
that think," the TwinLab one-liner, and two buttons that scroll to the
About section.

**Files touched:**
- `src/components/hero/HeroSection.tsx` — new

**Commands to run:**
```bash
bun run typecheck
bun run build
```

**Note:** the whole-branch review found three real bugs in this
component's first version — a timing overlap between the text entrance
and the graphic's start delay, the graphic rendering oversized on mobile,
and a hand-rolled reduced-motion check inconsistent with the project's
documented convention. See `hero-task-4-fix-round.md` for the fixes.
Commit: `9a397ac` (later amended, `7bdf4a2`).
