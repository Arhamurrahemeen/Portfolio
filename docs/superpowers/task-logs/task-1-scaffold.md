# Task 1: Scaffold the Vite + React + TS + Tailwind app

**Goal:** Stand up the base frontend project — Vite + React 19 + TypeScript
+ Tailwind CSS v4, using Bun as the package manager/runtime — so every later
task (design tokens, the falloff function, the Pretext layout, the dragon
cursor, and the final About-section wiring) has a working build to add onto.

**What was achieved:** A running Vite dev server and a clean production
build. `framer-motion`'s `MotionConfig reducedMotion="user"` is wired at the
app root in `src/main.tsx` — required scaffolding for every animation the
rest of the plan adds later, so users with `prefers-reduced-motion` set are
respected site-wide from day one.

**What to expect:** Visiting the dev server shows a bare page with only an
`<h1>Portfolio</h1>` heading — no styling, no design tokens yet (that's
Task 2). `bun run build` produces a `dist/` folder; `bun run typecheck`
reports no type errors.

**Files touched:**
- `package.json` — project metadata, scripts (`dev`, `build`, `preview`,
  `typecheck`, `test`), dependencies (`react`, `react-dom`, `framer-motion`)
- `vite.config.ts` — Vite config with `@vitejs/plugin-react` and
  `@tailwindcss/vite`
- `tsconfig.json` — strict TypeScript config targeting ES2022
- `index.html` — app HTML shell
- `src/main.tsx` — React root, wraps `<App />` in `MotionConfig`
- `src/App.tsx` — placeholder root component
- `src/index.css` — Tailwind import only (tokens added in Task 2)
- `bun.lock` — Bun's lockfile (generated)

**Commands to run:**
```bash
bun install       # install dependencies
bun run dev        # start the dev server (http://localhost:5173)
bun run build       # production build → dist/
bun run typecheck   # TypeScript check, no emit
```

**Notes:** Bun wasn't installed on the dev machine when this task started;
it was installed mid-session (`irm bun.sh/install.ps1 | iex`). An earlier
attempt at this task used `npm` instead and was reverted once Bun was
available, since Bun is the project's chosen package manager. Commit:
`6ebf1c5`.
