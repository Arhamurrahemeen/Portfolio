# Portfolio content build-out — design

**Date:** 2026-08-05
**Status:** approved
**Follow-on specs:** edge-lane car, audio layer (direction recorded here, §8)

## 1. Problem

The site is two screens tall. Hero is finished (`src/components/hero/`).
About exists but its copy is placeholder text *about interfaces*, not about
Arham. There is no nav, no projects, no experience, no skills, no footer.

After Hero shipped, Arham's assessment was: *"okay but not amazing... lacks
graphics, games touch (button sound/feel like Minecraft), Music elements and
cars elements like animated scroll motion car which follows you throughout
the site."* That escalates the personality direction past the ambient-only
conventions recorded in `personality.md`.

The escalation is legitimate, but both new ideas are **global layers over
content that does not exist yet**. A scroll-following car has nowhere to
drive on a two-screen page, and the sound layer has four clickable elements
to attach to. Building either first means building it against a page that
will change out from under it.

## 2. Decision

Build the content first. Settle the sound/car/music direction now (§8) and
leave the hooks those layers need, but implement them in separate specs.

Success criteria:

- A complete, scrollable portfolio with real substance sourced from the
  Obsidian vault (`Profile/Who is Arham.md`).
- The car and audio layers can later be added without editing any section
  component's internals.
- No new runtime dependencies.

## 3. Architecture

### 3.1 The section registry

`src/content/sections.ts` is a single ordered list of the page's sections:

```ts
export const SECTIONS = [
  { id: 'hero',       label: 'Home' },
  { id: 'about',      label: 'About' },
  { id: 'twinlab',    label: 'TwinLab' },
  { id: 'projects',   label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills',     label: 'Skills' },
  { id: 'contact',    label: 'Contact' },
] as const
```

Three consumers read it: the nav (links + active highlight), the car (scroll
checkpoints), and the audio layer (which guitar note plays on which section).
Without the registry each of the three hardcodes the same order independently
and they drift apart the first time a section is reordered.

The stats cluster is not a registry entry — it is a component inside the
About section, not a nav destination.

### 3.2 The section shell

`src/components/Section.tsx` owns the repeated anatomy: the `id` anchor,
heading treatment, vertical rhythm, and the scroll-reveal wiring. Sections
supply only their content. This exists because the alternative is retyping
the same reveal and spacing block seven times, where it will drift.

Interface: `{ id, title, children, className? }`. It does not know what any
section contains.

### 3.3 Content/presentation split

Section copy and data live in `src/content/*.ts` as plain typed arrays
(`projects.ts`, `experience.ts`, `stats.ts`). Components map over them. This
keeps the vault-sourced facts in one place, editable without touching JSX.

### 3.4 Car lane reservation

The page wrapper in `App.tsx` reserves a right-edge gutter (`lg:pr-14`) so
the car's future lane never overlaps content. Costs nothing now.

### 3.5 No preparation needed for audio

CTAs and cards already use `SPRING_SNAPPY` from `src/lib/motion.ts`. The
audio spec wraps those existing interaction handlers; nothing changes here.

## 4. Sections

Top to bottom:

| # | Section | Source | Notes |
|---|---------|--------|-------|
| 1 | Nav (new) | `sections.ts` | Sticky, backdrop-blurred, active-section highlight via `IntersectionObserver`. Mobile: disclosure menu. |
| 2 | Hero (built) | — | Change only the two CTA hrefs, which both currently point at `#about`. |
| 3 | About (rewrite) | vault §1–2 | Origin story, first person. Retains `DragonCursorText`. |
| 4 | Stats (new) | vault §4, §7 | Gauge treatment from `personality.md` §2. Renders inside About, not a separate section or nav entry. |
| 5 | TwinLab flagship (new) | vault §5 | The only project with inline detail. |
| 6 | Projects grid (new) | vault §7 | 7 secondary cards. |
| 7 | Experience (new) | vault §4 | Timeline: 4 roles + leadership. |
| 8 | Skills (new) | vault §3 | Three overlapping domains. |
| 9 | Footer / contact (new) | vault §1 | Email, LinkedIn, GitHub. |

### 4.1 About — origin story

Three short first-person paragraphs from the vault's self-summary: the uncle
who turned circuit boards into things that did things → why Computer Systems
Engineering rather than pure software → what that means now (Digital Twin, AI
Hardware, Robotics). It lands on "give machines the ability to think", which
the Hero headline already echoes, so the two sections rhyme instead of one
being filler.

Constraint: About stays a prose block. `DragonCursorText` is the site's one
signature pointer interaction and needs continuous text to repel. No cards,
no columns, no split layout.

### 4.2 Stats — the dashboard convention

Four numbers using the exact gauge pattern from `personality.md` §2 (tabular
numerals, thin baseline rule, small-caps label):

| Value | Label |
|-------|-------|
| 1st | IOBM Master's Expo 2025 |
| 108 | Participants, Techverse 2025 |
| 25 | Team led, SCE executive body |
| 3 | Paid engagements shipped |

The "3" counts VisionSync, HSK Bone Care, and the MST Lead Developer role.

Placed at the end of the About section, not as a standalone nav destination.

### 4.3 TwinLab flagship

Positioning line verbatim from the vault: *"We put a sensor on your
highest-cost asset and WhatsApp you before it fails or gets stolen — starting
with generators."*

Also carries: the two variants (Pro for Pakistani SME factories, Edu for
engineering universities), the stack (ESP32 · MQTT · InfluxDB · FastAPI), and
status framed forward-looking (pilot sequence in progress). No team roster —
vault §9 standing correction. No fundraising figures on a public site.

Visually distinct from the projects grid: full-width block, larger type,
its own treatment — this is the flagship, per the confirmed project
hierarchy.

### 4.4 Projects grid

Seven cards: ZeroBalance, VisionSync, IoT Quadcopter, VitalSense, MiniHPC,
HSK Bone Care HMS, Dockerrr ("Snake in a Box").

Each card carries title, a one-line description, 3–4 stack chips, and an
outcome badge (`1st place`, `flown`, `paid contract`, `publication track`).
Cards link to GitHub where a repo exists. No detail pages, no expanding
panels, no router.

### 4.5 Experience

Timeline, most recent first:

- OmniteX — Founder & CEO, 2026–present
- MST Private Limited — Lead Developer (Full Stack, part-time), 2025–2026, ended
- HSK Bone Care — Full Stack Developer (contract), Apr–Jul 2025
- PAC Kamra — IT & Networking Intern, Aug–Oct 2025
- SCE DUET Karachi — Vice President, Nov 2025–present

### 4.6 Skills

Three domains — Full-stack, Embedded & IoT, AI/ML — presented as overlapping
areas with the throughline named at their intersection: "giving hardware the
ability to think". A supporting row covers CUDA/parallel computing,
networking, and databases.

Explicitly not a grid of framework logos or proficiency bars, per
`anti-ai-aesthetic.md`.

## 5. Content constraints (vault §9 standing corrections)

These bind all copy in this build:

- Title at OmniteX is **CEO**.
- Do not cite any OmniteX team roster as current.
- **ZeroBalance**, never HisaabAI.
- **Firaaq**, never Firaaqa.
- **VisionSync**, never VisionBot.
- Never use the retired phrase "Building Product as Project".
- Interest areas are Digital Twin, AI Hardware, Robotics — never DevOps.
- The MST Private Limited role has ended.
- Exclude entirely: Phishing URL Detector, FIFA World Cup 2026 prediction
  pipeline.

Public-site addition: use `arhamurrahemeen@gmail.com`; do not publish the
phone number.

## 6. Files

```
src/
  content/
    sections.ts       NEW   ordered registry (nav + car + audio read it)
    projects.ts       NEW
    experience.ts     NEW
    stats.ts          NEW
  components/
    Section.tsx           NEW   shared section shell
    Nav.tsx               NEW
    AboutSection.tsx      REWRITE (keeps DragonCursorText)
    StatCluster.tsx       NEW   gauge primitive + cluster
    TwinLabSection.tsx    NEW
    ProjectsSection.tsx   NEW
    ProjectCard.tsx       NEW
    ExperienceSection.tsx NEW
    SkillsSection.tsx     NEW
    Footer.tsx            NEW
  App.tsx                 compose sections, add car-lane gutter
  lib/motion.ts           add staggerContainer for grids
  components/hero/HeroSection.tsx   CTA hrefs only
```

Reused rather than rebuilt: `fadeUp`, `staggerPhrase`, `SPRING_SNAPPY`,
`EASE`, `DURATION` from `src/lib/motion.ts`; the OKLCH token set in
`src/index.css`; `DragonCursorText` unchanged.

`staggerContainer` (0.08 stagger, for grids) is added alongside the existing
`staggerPhrase` (0.12, for phrase-like sequences) — the distinction is
`personality.md` §1's, and the projects grid is the first thing on this site
that is a list rather than a phrase.

## 7. Verification

- `bun run dev`, scroll the full page: every section reveals once, the nav
  active state tracks the current section, every nav link lands on its
  anchor.
- Both Hero CTAs reach `#twinlab` and `#projects`.
- Dragon Cursor still repels in About, and the text underneath is still
  selectable and readable by screen readers.
- Keyboard: tab through nav → CTAs → project cards → footer links, with a
  visible focus ring on each.
- OS reduced-motion enabled: reveals resolve instantly, nothing animates.
- Dark mode via OS preference: no unreadable text in any new section.
- `bun run test`: `sections.ts` ids are unique and non-empty. Both follow-on
  layers key off these ids, so a duplicate would silently break the car's
  checkpoints and the audio layer's note index at once.

## 8. Recorded direction for follow-on specs

Decided in this session, not implemented here.

**Edge-lane car.** A small side-profile car on a thin vertical road pinned to
the right page edge. Its position maps to scroll progress; each `sections.ts`
entry is a checkpoint it passes. It leans into direction changes and flashes
a brake light when scrolling stops. It functions as a real scroll-progress
indicator rather than decoration, and never overlaps content.

**Audio layer.** A short percussive click on buttons and cards — the
Minecraft-style "act" Arham asked for — plus one note of a chord voicing each
time a section enters the viewport, played from Arham's own recorded guitar
and indexed off `sections.ts`. Scrolling the site top to bottom therefore
plays a phrase. Global mute control; silent until the visitor's first
interaction, per browser autoplay policy. This is what "music elements"
resolves to.

Build order: content (this spec) → car → audio. The audio layer is last
because it is blocked on Arham recording roughly eight guitar samples; the
car has no such dependency.

This supersedes the open questions in `portfolio_design_direction`'s
2026-08-04 update. It also settles the "dedicated hobbies section?" question:
no. Music and cars remain expressed through how the site behaves, now
literally rather than only ambiently.
