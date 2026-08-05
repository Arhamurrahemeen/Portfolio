# Hyperframes Composition Brief: Arham's Portfolio (Dragon Cursor build)

## Objective
Create a short dev-flex brag video for Arham's in-progress founder/engineer portfolio, centered on its one genuinely finished, well-crafted interaction: the dragon-cursor text-repel effect.

## Output
- Composition directory: `brag-output/composition/`
- Rendered video: `brag-output/brag.mp4`
- Format: landscape — 1920x1080
- Duration: ~19.5 seconds (15-25s range)

## Source Material
- Project root: `D:\Portfolio`
- Primary files read: `src/App.tsx`, `src/components/hero/HeroSection.tsx`, `src/components/hero/NetworkGraphic.tsx`, `src/components/AboutSection.tsx`, `src/components/dragon-cursor/DragonCursorText.tsx`, `src/components/dragon-cursor/DragonSvgPlaceholder.tsx`, `src/index.css`, `README.md`, `STACK.md`
- Product name: Arham's portfolio (personal site; no separate product brand — the featured project mentioned in the hero is "TwinLab")
- Tagline / strongest claim: "I build the intelligence behind machines that think."
- Key UI or visual moment to recreate: the About section's dragon-cursor text-repel effect — nearby characters radially repel from the cursor and spring back via real spring physics (`usePointerRepulsion` + `falloff` in the source), plus the Hero's node-and-edge network graphic drawing in (edges first, then nodes, orange accent node last).
- Copy that must appear verbatim:
  - "Founder, OmniteX"
  - "I build the intelligence behind machines that think."
  - "Right now, that's TwinLab — industrial digital twins for factories that can't afford downtime."
  - "I build interfaces that move the way good writing reads: with rhythm, restraint, and a reason for every beat. This section is where that shows up first." (About paragraph — only "...rhythm, restraint..." needs to be legible during the repel sweep, full line can be present)
  - "Text that's afraid of your cursor." (brag video's own line, not site copy)
  - "Real text. Real physics. Not a GIF." (brag video's own line, not site copy)

## Creative Direction
- Tone preset: default
- Creative direction: early-build dev flex — playful, proud, honest about being two sections deep; no corporate polish talk, no fake CTA
- Interpretation: comfortable 4-5 scene pacing (each scene 2.3-6.3s), warm direct voice, crossfade/clean-slide transitions, let the interaction be the joke instead of overselling it
- Angle: This is a "look what I just shipped" flex, not a product pitch. Lead with the coolest thing that exists today (the repelling text) rather than pretending the site is a finished product. Honest about being early, proud of the one thing that's genuinely well-crafted.
- Hook: Text sits still. A cursor drifts toward it. Before contact, the nearest letters flinch away and spring back — alive, unexplained, no caption yet.
- Outro / punchline: Identity card — name, "Founder, OmniteX," and "Two sections in. Building it live." No fake CTA, no download prompt.
- Avoid:
  - Generic SaaS language ("streamline your workflow", etc.)
  - Abstract filler visuals (no color washes or generic motion graphics unrelated to the actual site)
  - Overselling the site as more finished/feature-complete than it is
  - Inventing UI/sections that don't exist in the codebase (e.g. no pricing, no dashboard — there are only Hero + About)

## Visual Identity
- Background: `oklch(98% 0.003 260)` light mode / `oklch(9% 0.004 260)` dark mode — near-white/near-black with a faint blue-260 tint
- Text: `oklch(14% 0.005 260)` (fg, light mode) / `oklch(98% 0.003 260)` (fg, dark mode)
- Accent: `oklch(63% 0.21 40)` — warm orange, used on the network graphic's one accent node
- Primary/brand: `oklch(55% 0.14 260)` — indigo-blue, used on the hero CTA button and focus ring
- Border/muted: `oklch(90% 0.005 260)` light / `oklch(22% 0.006 260)` dark (border); `oklch(42% 0.008 260)` light / `oklch(68% 0.007 260)` dark (muted fg)
- Display font: system-ui (no custom font pairing chosen yet in the actual codebase — keep the video honest to that: clean system sans, not a borrowed display face)
- Body font: system-ui
- Corner radius language: 4px/8px/12px/24px (sm/md/lg/xl) — soft, not sharp, not pill-shaped
- Visual references from the project: the dragon-cursor character-repel effect (About section), the node-and-edge network graphic with staggered edge-draw then node-pop-in then accent-node-last (Hero section), the hero's two-CTA row (filled indigo button + outlined button)

## Storyboard
Use the storyboard in `brag-output/brag-plan.md` as the creative contract — it has full per-scene audio and sequencing detail. Summary:

1. Hook: the flinch — 3.0s — real About-section text on real bg/text colors; cursor drifts in, nearest letters radially repel and spring back as it passes. No caption.
2. Label — 2.3s — "Text that's afraid of your cursor." slams in over the still-quivering paragraph.
3. Hero recreate — 6.3s — eyebrow → headline → subhead settle in left side; network graphic draws in beside it (edges staggered, then nodes staggered, orange accent node last with overshoot).
4. Dragon cursor, closer pass — 4.2s — tighter framing on "rhythm, restraint," cursor sweeps across producing a visible wave of character displacement; caption card "Real text. Real physics. Not a GIF." drops in at the bottom.
5. Outro — 3.7s — identity card: name, "Founder, OmniteX," "Two sections in. Building it live."

## Audio
- Audio role: light, playful motion-matched accents over a clean upbeat bed (moderate SFX energy per `default` tone)
- Audio arc: steady mid-energy bed under the whole video at low-moderate volume (~0.30) with no big swell; two accented beats (accent-node landing in Scene 3, outro card in Scene 5) land on the track's strong cues; fades out over the last ~1s
- Music: `happy-beats-business-moves-vol-9-by-ende-dot-app.mp3` (mid-energy, slightly laid-back — fits an engineering flex better than the more hyped vol-1)
- Music treatment: enters at 0 under Scene 1 at ~0.25-0.30 volume, holds steady (no dramatic swell — restraint is the point), fades out in the last ~1s of Scene 5
- Music cue guidance: bundled preset at `assets/music/cues/happy-beats-business-moves-vol-9-by-ende-dot-app.music-cues.json` / `.md` (tempo 114.84 BPM). Strong-cue candidates in the 0-25s window: 3.70s, 4.23s, 5.28s, 6.34s, 7.92s, 8.44s, 10.54s (all ~0.99-1.00), 11.60s, 12.65s, 23.17s. Suggested locks: Scene1→2 cut near 3.70s, accent-node landing (Scene 3's biggest single beat) near 10.54s, outro card entry near one of the 15-16s beat-grid points (full beat grid is in the JSON at ~0.52s spacing, useful for the per-node pop-ins in Scene 3). Treat as hints — shift ±0.15s for major moments, ±0.10s for small entrances, skip if it hurts readability.
- Audio-reactive treatment: subtle — the accent node's glow (Scene 3) and the outro identity card's presence (Scene 5) may breathe slightly with RMS/bass energy; no waveform/equalizer visuals, no strobing
- Audio-coupled moments:
  - Scene 1 (flinch) — per-character skitter as letters scatter + a light spring "tick" as each settles back
  - Scene 2 (label) — single soft pop/click as the line lands, timed near the 3.70s strong cue
  - Scene 3 (hero + graphic draw-in) — light per-node pop ticks, accented on the last 2-3 nodes rather than every node; one distinct higher-pitched tick on the accent node landing near 10.54s
  - Scene 4 (closer pass) — denser skitter/spring layer than Scene 1 (the sweep covers more characters); soft drop-in tick on the caption card
  - Scene 5 (outro) — one soft final accent as the identity card settles, near a 15-16s beat-grid point
- SFX selection guidance: match the gesture — `interface/` or `ui/` click/rollover-family sounds for the repel skitter and spring ticks, `interface/drop_*` for card/label pop-ins, a distinct single higher-character tick (e.g. a light `impactGlass_light_*` or `impactMetal_light_*`) reserved for the accent-node landing so it reads as the biggest beat in the video
- SFX analysis guidance: read `~/.claude/skills/brag/assets/sfx/sfx-analysis.md` (or `skills/brag/assets/sfx/sfx-analysis.md`); prefer low/medium high-frequency-risk files since most cues here repeat several times per scene
- Exact SFX choice: Hyperframes should choose filenames, timestamps, density, and volume based on the implemented animation
- Audio files: music copied to `brag-output/composition/assets/music/`; Hyperframes copies any SFX it selects into the same `assets/` tree

## Hyperframes Instructions
Load the composition-building Hyperframes domain skills — `hyperframes-core` (composition contract + `data-*` timing), `hyperframes-animation` (motion), `hyperframes-creative` (design spec, beats, audio-reactive), `hyperframes-keyframes` (seek-safe keyframes), and `hyperframes-cli` (lint/check/render). `/brag` is its own workflow: do not enter the `hyperframes` entry-point intent interview and do not route into its generic promo / launch-video workflow. Prefer native Hyperframes conventions over anything in `/brag`.

Requirements:
- Show at least one real UI, copy, or visual element from the source project (the dragon-cursor repel effect and the hero + network graphic both qualify and both should appear).
- Keep all text readable in the final render — respect the reading-time floors from `brag-plan.md`.
- Keep the video within 15-25 seconds.
- Include the planned music/SFX layer.
- Treat `/brag` audio notes as guidance, not a fixed cue sheet. Choose SFX after the visual animation exists.
- Treat music cue metadata as optional timing hints; ignore cues that hurt readability, scene pacing, or the product story.
- Major reveals may move toward nearby strong cues within ~0.15s. Smaller entrances may align to nearby beat points within ~0.10s. Use 1-3 strong cue locks in this ~19.5s video.
- Use SFX to support motion and interaction: drop/pop sounds for card-like reveals, a distinct announcement-style cue for the accent-node payoff, click/tick sounds for the repel-effect character motion, restraint elsewhere.
- Honor the planned fade-out under the outro.
- When music is present, extract audio data and wire at least one visual element (accent-node glow, outro card presence) to RMS/frequency energy, subtly. Avoid waveform/equalizer visuals, musical-note graphics, strobing, or heavy pulsing.
- Use local assets for audio and any required runtime/media dependencies.
- Run `hyperframes check` before render — it is brag's single gate.
