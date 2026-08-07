# Brag Plan: Arham's Portfolio (Live Trace)

## What is this app?
A personal engineering portfolio for Arham — founder of OmniteX/TwinLab — themed as a working electronics bench: an oscilloscope trace line docked under the nav pulses as you scroll, and a Karplus-Strong synthesized plucked-string note fires per section, playing an actual chord arpeggio as you scroll top to bottom.

## The angle
This isn't a template portfolio with a hero image and a "view my work" button — it's an instrument. The site's own scroll position is wired to a signal trace and a plucked string, like the whole page is a circuit being probed. The video's job is to make that legible in 18 seconds: the trace pulses, a note rings out, and the payoff is that the person who built this is also building TwinLab — sensors that watch factory machines the same way this site watches you scroll.

## Hook (first 2-3 seconds)
Full-bleed board-green dark background. A thin oscilloscope trace line draws itself across the frame, flat and idle — then a pulse of teal light travels down it and a single plucked string note rings out. Text slams in sync with the pulse: "MACHINES DON'T THINK."

## Key moments (the middle)
- The trace line pulsing at each section boundary, paired with a plucked note — established as a rhythm, not a one-off.
- The TwinLab pitch card: the ESP32 / MQTT / InfluxDB / FastAPI stack pills arriving one by one, over the actual line "We put a sensor on your highest-cost asset and WhatsApp you before it fails or gets stolen."
- The About section's stat gauges counting up (1st, 108, 25) as a pinned rail fills, while cursor-repelled text scatters and springs back under a crosshair cursor.

## Outro / punchline
Trace line settles back to its flat idle state — like a monitor reading a steady pulse — as the wordmark and tagline land: "Founder, OmniteX. I build the intelligence behind machines that think." One last pluck note decays into silence.

## User flow worth showing
Scrolling the page itself is the flow: scroll from Hero into About → the live trace line pulses and a plucked note plays at each section change → stats count up inside a pinned rail → hovering the About paragraph scatters its letters away from the crosshair cursor and they spring back on pointer-leave. This is the site's real interaction model, not a diagram of it.

## Tone
- Preset: cinematic
- Creative direction: an oscilloscope brought to life — signal traces and plucked-string notes standing in for a heartbeat, with the founder's pitch as the dramatic payoff
- Interpretation: wide, confident shots with big type; each beat lands before the next begins; the trace pulse and pluck note are the recurring motif that ties every scene together, so restraint matters more than density

## Format: landscape — 1920x1080
## Duration: 18s

## Visual identity (from the project)
- Background: #f1f3f0 (neutral-50, ESD-mat paper) for light scenes; #0e2e24 (board) for the TwinLab/dark scenes
- Accent: #33d1b5 (trace) for the signal line and pulses; #e8a33d (accent-500) for stat underlines
- Text: #14171a (neutral-900) on light scenes, #eff3ef (board-fg) on dark scenes
- Display font: Bricolage Grotesque
- Body font: Inter
- Mono (stack pills, stat numerals): IBM Plex Mono
- Strongest visual element: the LiveTrace canvas signature (a thin scope line that idles flat and pulses with a decaying sine-envelope at scroll/section changes) plus the crosshair custom cursor

## Share copy (draft)
My portfolio has an oscilloscope for a scrollbar — it pulses and plays a plucked guitar note every time you scroll past a section. Also, I'm building TwinLab: sensors that text you before your factory gear dies.

## Audio direction
- Role: cinematic support with motion-matched accents — the plucked-string identity of the real site (Karplus-Strong synthesis, Em add9 voicing) should be evoked, not literally embedded
- Music: a restrained cinematic/ambient bed with room for plucked guitar or synth-pluck accents to sit on top; low string swell under the outro
- Music treatment: quiet start under the hook, mild swell into the TwinLab/highlight scenes, fade under the outro line, full stop after the final pluck
- Music cue guidance: to be detected at composition time (custom bed); target strong cues at the hook's trace-pulse landing (~0s), the TwinLab pitch reveal (~7-8s), and the outro wordmark landing (~14-15s)
- Audio-reactive treatment: subtle — the trace line's pulse brightness/amplitude and the stat-gauge glow may breathe with music energy, no waveform bars
- SFX posture: sparse, motion-matched — a plucked-string "note" accent on each trace pulse / section beat, a soft click on cursor-hitbox moments, nothing dense
- Audio-coupled moments: trace pulse + pluck note at each scene transition; stack pills arriving one by one with a soft tick each; stat digits counting up with a light tick-tick-tick; repel-text scatter with a faint whoosh
- Restraint rule: never more than one accent per beat; no dense rhythmic layer — this is a signal, not a drum loop

## Storyboard

### Scene 1 — Flatline to pulse — 3s
Full-bleed dark board-green background. A thin trace line draws itself across the frame mid-screen, idling flat. A pulse of teal light travels down it left to right. Text slams in sync with the pulse landing: "MACHINES DON'T THINK." (caps, Bricolage Grotesque, large).
Sequential/interaction: none
Audio intent: quiet tension, then a single grounding pluck note as the pulse lands
Audio-coupled idea: the hook line's landing is timed to the pluck note's attack
Music: quiet ambient bed, just starting
Transition mood: hard cut → Scene 2

### Scene 2 — The reveal — 3s
Cut to light "paper" background. Ghost wordmark "THINK" fades in oversized behind the foreground text (echoing the real hero). Text: "I build the intelligence behind machines that think." Crosshair cursor blips into frame near the headline.
Sequential/interaction: none
Audio intent: confident settle after the hook's tension
Audio-coupled idea: none
Music: bed continues, mild lift
Transition mood: dramatic wipe → Scene 3

### Scene 3 — TwinLab pitch — 4.5s
Cut to dark board-green section (TwinLab). Line reveals: "We put a sensor on your highest-cost asset and WhatsApp you before it fails or gets stolen." Below it, four stack pills — ESP32, MQTT, InfluxDB, FastAPI — arrive one by one, each with a soft tick and a small trace-pulse echo.
Sequential/interaction: yes — 4 stack pills arrive one by one, ~0.35s apart, each paired with a tick sound; hold the full set on screen for at least 1s after the last pill lands
Audio intent: precise, technical, building momentum
Audio-coupled idea: each pill arrival ticks; the line reveal syncs to a trace pulse
Music: swell begins
Transition mood: clean wipe → Scene 4

### Scene 4 — The site is the demo — 4.5s
Cut to light paper background, split framing: left side shows the pinned About rail with stat gauges counting up (1st, 108, 25) inside a vertical fill rail; right side shows repel-text scattering under the crosshair cursor and springing back. The thin trace line runs along the top of frame, pulsing once per stat landing.
Sequential/interaction: yes — 3 stat gauges count up in sequence (~0.5s apart), each landing paired with a trace pulse + tick; repel-text scatter shown as a continuous cursor sweep, not sequential
Audio intent: alive, kinetic, showing the product actually working
Audio-coupled idea: stat count-ups tick, repel-text scatter gets a faint whoosh under the cursor sweep
Music: fullest point of the swell
Transition mood: soft crossfade → Scene 5

### Scene 5 — Outro — 3s
Cut to dark board-green, full-bleed. Trace line settles back to a flat idle line. Wordmark/name lands center, tagline beneath: "Founder, OmniteX. I build the intelligence behind machines that think." Final pluck note rings and decays; music fades under it to silence.
Sequential/interaction: none
Audio intent: resolution, a heartbeat settling to steady
Audio-coupled idea: final pluck note timed to the wordmark's landing, then let it ring out alone
Music: fades to nothing under the last note
Transition mood: soft crossfade → end

**Music mood for this video:** cinematic
**Audio summary:** A quiet ambient/cinematic bed swells from the hook through the TwinLab pitch and peaks during the "site is the demo" scene, then fades under a final plucked-string note that rings out alone as the trace line settles flat — mirroring the real site's own scroll-triggered pluck-and-pulse signature throughout.
