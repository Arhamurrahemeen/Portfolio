# Task 2: Wire portfolio-design-system tokens into Tailwind

**Goal:** Wire the `portfolio-design-system` skill's color/radius/shadow
tokens into Tailwind CSS v4 via the `@theme` directive, so every component
built from here on (including the Dragon Cursor feature) pulls from a real
design system instead of arbitrary Tailwind defaults or raw hex values.

**What was achieved:** A full OKLCH color-ramp token set (primary, neutral,
accent), radius scale, and two-step shadow scale, all defined in
`src/index.css`'s `@theme` block. Semantic aliases (`--color-bg`,
`--color-fg`, `--color-border`, etc.) map onto the ramps in `:root`, with a
`prefers-color-scheme: dark` override that remaps them for dark mode — no
component needs its own light/dark logic, it just uses the semantic
variable. `App.tsx` was updated to consume `--color-bg`/`--color-fg`
directly, proving the tokens resolve through Tailwind's build.

**What to expect:** The dev server now shows a page with the neutral-token
background/foreground colors (not browser-default black-on-white), and
should flip automatically if the OS is set to dark mode. Typography and
spacing were **not** redefined — Tailwind v4's stock scale already matches
the design system's spec exactly, so `text-3xl`, `p-6`, etc. work as-is.

**Files touched:**
- `src/index.css` — added the `@theme` token block, `:root` semantic
  aliases, dark-mode media query override, base `body` reset
- `src/App.tsx` — now uses `bg-[var(--color-bg)] text-[var(--color-fg)]`

**Commands to run:**
```bash
bun run build   # confirms the @theme tokens compile with no errors
bun run dev      # visually confirm background/text colors + dark-mode toggle
```

**Open item:** the dark-mode toggle and general token rendering haven't had
a live visual/browser check yet in this environment (browser automation
tooling wasn't available when this task ran) — token resolution was
confirmed by inspecting the compiled CSS output instead. Worth a real
visual pass once browser tooling is available, before final ship. Commit:
`2109e89`.
