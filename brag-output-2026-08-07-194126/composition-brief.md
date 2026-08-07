# Hyperframes Composition Brief: Arham's Portfolio (Live Trace)

## Objective
Create a short cinematic launch-style brag video for Arham's personal engineering portfolio — themed as a working electronics bench where an oscilloscope trace line and a synthesized plucked-string note track the visitor's scroll.

## Output
- Composition directory: `brag-output-2026-08-07-194126/composition/`
- Rendered video: `brag-output-2026-08-07-194126/brag.mp4`
- Format: landscape — 1920x1080
- Duration: 18 seconds

## Source Material
- Project root: `D:\Portfolio`
- Primary files read: `index.html`, `src/index.css`, `src/content/data.ts`, `src/content/sections.ts`, `src/components/hero/HeroSection.tsx`, `src/components/TwinLabSection.tsx`, `src/components/LiveTrace.tsx`, `src/components/AboutSection.tsx`, `src/components/ProjectsSection.tsx`, `src/components/CustomCursor.tsx`, `src/components/repel-text/RepelText.tsx`, `src/lib/synth.ts`
- Product name: Arham — Founder, OmniteX (portfolio site)
- Tagline / strongest claim: "I build the intelligence behind machines that think."
- Key UI or visual moment to recreate: the LiveTrace canvas signature — a thin scope line docked under the nav that idles flat and pulses with a decaying sine-envelope at each section change, paired with a Karplus-Strong synthesized plucked note (see `src/lib/trace.ts` + `src/lib/synth.ts` for the real mechanic — recreate the visual/audio *idea*, not the literal canvas code)
- Copy that must appear verbatim:
  - "I build the intelligence behind machines that think."
  - "We put a sensor on your highest-cost asset and WhatsApp you before it fails or gets stolen — starting with generators."
  - "Founder, OmniteX"
- Other real copy available for smaller text (stack pills, stat labels): ESP32 / MQTT / InfluxDB / FastAPI; stats "1st — IOBM Expo 2025", "108 — Techverse participants", "25 — Team led"

## Creative Direction
- Tone preset: cinematic
- Creative direction: an oscilloscope brought to life — signal traces and plucked-string notes standing in for a heartbeat, with the founder's pitch as the dramatic payoff
- Interpretation: wide, confident shots with big type; each beat lands before the next begins; the trace pulse + pluck note is the recurring motif tying every scene together — restraint over density
- Angle: This is not a template portfolio with a hero shot and a CTA — it's an instrument. The site's own scroll position drives a signal trace and a plucked string, an actual chord arpeggio ringing out as you scroll top to bottom. The video makes that legible in 18 seconds: trace pulses, a note rings, and the payoff is that the person behind it also builds TwinLab — sensors that watch factory machines the same way this site watches you scroll.
- Hook: full-bleed dark board-green background; a thin trace line draws itself across frame, idles flat, then a pulse of teal light travels down it as a single plucked note rings; "MACHINES DON'T THINK." slams in synced to the pulse landing.
- Outro / punchline: trace line settles back to flat idle (like a monitor reading a steady pulse) as wordmark + tagline land: "Founder, OmniteX. I build the intelligence behind machines that think." One last pluck note decays into silence.
- Avoid:
  - Generic SaaS language
  - Abstract filler visuals unconnected to the trace/pluck motif
  - Waveform bars, equalizer graphics, or literal music-note icons (the trace line IS the visualizer)
  - Unrelated visual redesign — stay inside the Live Trace palette

## Visual Identity
- Background (light scenes): `#f1f3f0` (neutral-50, "ESD-mat paper")
- Background (dark/board scenes): `#0e2e24`
- Text (light scenes): `#14171a`
- Text (dark scenes): `#eff3ef`
- Accent / trace line + pulses: `#33d1b5` (idle line may use the dimmer `#0f6b5c`)
- Accent / stat underlines: `#e8a33d`
- Display font: Bricolage Grotesque (Google Fonts — already linked via `index.html`'s existing `<link>`, same query string works: `family=Bricolage+Grotesque:opsz,wght@12..96,400..800`)
- Body font: Inter
- Mono (stack pills, stat numerals, tech labels): IBM Plex Mono
- Visual references from the project:
  - The LiveTrace scope line (flat idle → pulse with decaying envelope)
  - The crosshair custom cursor (22px ring + crosshair ticks, see `CustomCursor.tsx`)
  - The TwinLab dark "board" section treatment
  - The About section's pinned rail + count-up stat gauges (`AboutSection.tsx`)
  - The ghost oversized wordmark behind the hero headline ("THINK")

## Storyboard
Use the storyboard in `brag-output-2026-08-07-194126/brag-plan.md` as the creative contract.

Scene summary:
1. Flatline to pulse — 3s — dark board bg, trace line draws + pulses once, "MACHINES DON'T THINK." lands on the pulse
2. The reveal — 3s — light bg, ghost "THINK" wordmark, full headline "I build the intelligence behind machines that think.", crosshair cursor blips in
3. TwinLab pitch — 4.5s — dark board bg, pitch line reveals, 4 stack pills (ESP32/MQTT/InfluxDB/FastAPI) arrive one by one ~0.35s apart with a tick + trace-pulse echo each, hold full set ≥1s
4. The site is the demo — 4.5s — light bg, split framing: pinned stat rail counting up (1st / 108 / 25) on one side, repel-text scattering under the crosshair cursor on the other, trace line runs along top pulsing per stat
5. Outro — 3s — dark board bg, trace line settles flat, wordmark + tagline "Founder, OmniteX. I build the intelligence behind machines that think." lands, final pluck note rings and decays

## Audio
- Audio role: cinematic support with motion-matched accents — evoke the real site's plucked-string identity (Karplus-Strong, Em add9 voicing) without embedding the literal synth code
- Audio arc: quiet under the hook → mild swell into the TwinLab pitch → fullest point during the "site is the demo" scene → fades to nothing under the final outro pluck
- Music: `assets/music/happy-beats-business-moves-vol-12-by-ende-dot-app.mp3` (steady, clean, cinematic-appropriate; 109.96 BPM)
- Music treatment: start ~0.25-0.3 volume under the hook, gentle rise through scenes 3-4, fade out under the outro line so the final SFX pluck rings alone
- Music cue guidance: bundled preset at `assets/music/cues/happy-beats-business-moves-vol-12-by-ende-dot-app.music-cues.json` (+ `.md`). Suggested strong-cue locks (±0.15s, use natural timing if it hurts readability):
  - ~8.74s (strong_beat, 0.99) — land the TwinLab stack-pills' full-set hold (end of Scene 3) here
  - ~13.11s (strong_beat, 0.98) — land the final stat gauge's count-up completion (Scene 4) here
  - Beat grid available for the 4 stack-pill arrivals in Scene 3 (~6.5-8.5s window) and the 3 stat count-ups in Scene 4 (~11-13.5s window) — snap each to the nearest beat within ±0.10s, but hold each readable line to its floor (don't let beat spacing outrun reading time)
- Audio-reactive treatment: subtle — the trace line's pulse brightness/amplitude and the stat-gauge glow may breathe gently with music RMS; no waveform/equalizer visuals
- Audio-coupled moments:
  - Scene 1 hook line landing — synced to the trace pulse's arrival and a plucked note attack
  - Scene 3 stack pills — each arrival gets a soft tick + small trace-pulse echo
  - Scene 4 stat count-ups — each digit landing gets a light tick; repel-text cursor sweep gets a faint whoosh
  - Scene 5 outro — final pluck note timed to the wordmark landing, then rings out alone as music fades
- SFX selection guidance (cinematic tone → 2-3 big cues, plus small motion-matched ticks):
  - Hero/hook pulse landing: `assets/sfx/impact/impactBell_heavy_000.ogg` (deep resonant bell, dramatic — use once, sparingly)
  - TwinLab reveal / reveal moments: `assets/sfx/impact/impactSoft_medium_000.ogg` (safest reveal thud)
  - Outro wordmark landing: `assets/sfx/impact/impactBell_heavy_003.ogg` (deep resonant bell, dramatic close)
  - Stack pills / stat ticks: small, quiet click/tick — choose from Hyperframes' own interface/ui SFX set at composition time to match the exact implemented motion (not copied into this brief's asset list; pull additional files from `~/.claude/skills/brag/assets/sfx/` as needed and copy them into `composition/assets/sfx/` before use)
- SFX analysis guidance: see `~/.claude/skills/brag/assets/sfx/sfx-analysis.md` — prefer low/medium HF-risk files for the repeated tick moments (Scenes 3-4); the two bell hits above are the only high-emphasis cues.
- Exact SFX choice, density, and final timestamps: Hyperframes' call, based on the implemented animation.
- Audio files already copied into `brag-output-2026-08-07-194126/composition/assets/`:
  - `music/happy-beats-business-moves-vol-12-by-ende-dot-app.mp3`
  - `music/cues/happy-beats-business-moves-vol-12-by-ende-dot-app.music-cues.json` + `.md`
  - `sfx/impact/impactBell_heavy_000.ogg`, `sfx/impact/impactBell_heavy_003.ogg`, `sfx/impact/impactSoft_medium_000.ogg`
  - Pull any additional tick/click SFX from `~/.claude/skills/brag/assets/sfx/` into this same `composition/assets/sfx/` tree as needed.

## Hyperframes Instructions
Load the composition-building Hyperframes domain skills — `hyperframes-core` (composition contract + `data-*` timing), `hyperframes-animation` (motion), `hyperframes-creative` (design spec, beats, audio-reactive), `hyperframes-keyframes` (seek-safe keyframes), and `hyperframes-cli` (lint/check/render). `/brag` is its own workflow: do not enter the `hyperframes` entry-point intent interview and do not route into its generic promo / launch-video workflow. Prefer native Hyperframes conventions over anything in `/brag`.

Requirements:
- Show at least one real UI, copy, or visual element from the source project (the trace line, the TwinLab pitch card, the About stat rail, and the crosshair cursor all qualify).
- Keep all text readable in the final render — respect the reading-time floor from `brag-plan.md` (short label ~0.8s settled, sentence ~0.3s/word).
- Keep the video within 15-25 seconds (target 18s).
- Include the planned music/SFX layer.
- Treat `/brag` audio notes as guidance, not a fixed cue sheet. Choose exact SFX after the visual animation exists.
- Treat music cue metadata as optional timing hints — ignore cues that hurt readability, scene pacing, or the product story. Use only the 2 suggested strong-cue locks above unless the edit clearly benefits from a third.
- Use SFX to support motion and interaction: soft ticks for the sequential stack-pill/stat reveals, the two bell hits for the hook and outro payoffs, restraint everywhere else.
- Honor the planned music treatment: quiet start, swell through the middle, fade under the outro so the final pluck SFX rings alone.
- Extract audio data and wire at least one visual element (trace-line pulse brightness/amplitude, or stat-gauge glow) to RMS/frequency energy per the `hyperframes-creative` audio-reactive workflow. If extraction is unavailable, document that and skip — don't block the render.
- Use local assets for audio; all paths relative to `composition/`, never absolute.
- Run `npx hyperframes check` before render — it is `/brag`'s single gate.
