# Hero Task 4: Wire into the page

**Goal:** Make the Hero section a permanent part of the live page — render
it above the About section, and give the About section the `id="about"`
anchor its CTAs need (a gap the plan caught before it shipped: the CTAs
were specified to link to `#about`, but nothing had ever added that id to
`AboutSection`).

**What was achieved:** `App.tsx` now renders `<HeroSection />` followed by
`<AboutSection />`. `AboutSection`'s root `<section>` has `id="about"`.

**What to expect:** Visiting the site shows the Hero first, then the
About/Dragon-Cursor section below it. Both Hero CTAs scroll smoothly to
About when clicked (confirmed live: the URL updates to `#about` and the
page scrolls there).

**Files touched:**
- `src/App.tsx` — modified
- `src/components/AboutSection.tsx` — modified (added `id="about"`)

**Commands to run:**
```bash
bun run typecheck
bun run test    # 4 falloff tests, unaffected by this plan
bun run build
bun run dev      # visit http://localhost:5173
```

**Verification notes:** desktop layout and CTA scrolling were confirmed
live in a browser. Two checks could not be done live in this session's
automation environment: the mobile/narrow-viewport stacking (the
automation tool's window resize didn't propagate to the page's actual
viewport) and the `prefers-reduced-motion` toggle (no tool available to
emulate it). Both were verified by code review instead — see the
whole-branch review findings in `hero-task-4-fix-round.md`, which also
caught and fixed three real bugs missed by the code-only checks. Commit:
`67cc3bd`.
