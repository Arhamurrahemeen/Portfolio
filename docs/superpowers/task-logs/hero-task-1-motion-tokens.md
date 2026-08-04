# Hero Task 1: Shared motion tokens

**Goal:** Materialize the motion tokens `motion.md`/`personality.md` had
only documented as reusable snippets — `EASE`, `DURATION`, `DISTANCE`,
`fadeUp`, `staggerPhrase`, `SPRING_SNAPPY` — into an actual shared file,
since the Hero section is the second feature needing them (the Dragon
Cursor feature had everything inlined per-component instead).

**What was achieved:** `src/lib/motion.ts` exports all six tokens. Later
fixed during the whole-branch review to also export `PHRASE_STAGGER`/
`PHRASE_DELAY` as named constants (so timing math elsewhere can't silently
drift) and to add the missing `type: 'spring'` to `SPRING_SNAPPY` (see the
Task 9 fix-round log for why that mattered).

**What to expect:** No visible change on its own — this file has no
consumer until the Hero components (Tasks 10-11) import from it.

**Files touched:**
- `src/lib/motion.ts` — new

**Commands to run:**
```bash
bun run typecheck   # clean
bun run build         # clean (file is unused/tree-shaken until later tasks import it)
```

Commit: `9fef3ce` (later amended by the fix round, `7bdf4a2`).
