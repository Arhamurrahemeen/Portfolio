# Brag Plan: Arham's Portfolio (Dragon Cursor build)

## What is this app?
A founder/engineer portfolio in progress — two sections live so far (Hero, About) — whose standout feature is a signature interaction: paragraph text that physically flinches away from a custom cursor and springs back, built on real per-character physics, not a GIF.

## The angle
This is a "look what I just shipped" dev flex, not a product pitch. The video leads with the coolest thing that exists today (the repelling text) rather than pretending the site is a finished product. Honest about being early (two sections), proud of the one thing that's genuinely well-crafted.

## Hook (first 2-3 seconds)
Text sits still on screen. A cursor drifts toward it. Before contact, the nearest letters flinch away and spring back — alive, unexplained, no caption yet. The motion itself is the hook.

## Key moments (the middle)
- The hero recreate: eyebrow "Founder, OmniteX" → headline "I build the intelligence behind machines that think." → subhead naming TwinLab → the node-and-edge network graphic drawing in beside it, edges first, nodes popping in, the orange accent node landing last with a snap.
- A second, closer pass on the dragon-cursor effect: cursor sweeps across "rhythm, restraint" and a wave of characters scatter and spring back — proving it's a real physics response to cursor position, not a canned animation.

## Outro / punchline
Portfolio identity card: name + "Founder, OmniteX" + a light, honest line about being early — the site's a work in progress, but the craft bar is already set.

## User flow worth showing
none — landing-page only (portfolio has no app/product flow yet; the strongest material is the two live sections and their two signature interactions: the dragon-cursor repel effect and the hero's animated network graphic draw-in).

## Tone
- Preset: default
- Creative direction: early-build dev flex — playful, proud, honest about being two sections deep, no corporate polish talk
- Interpretation: comfortable 4-5 scene pacing (3-5s each), warm direct voice, crossfade/clean-slide transitions, let the interaction be the joke instead of overselling it

## Format: landscape — 1920x1080
## Duration: ~19.5s target

## Visual identity (from the project)
- Background: oklch(98% 0.003 260) light / oklch(9% 0.004 260) dark — near-white/near-black with a faint blue-260 tint
- Accent: oklch(63% 0.21 40) — warm orange (the network graphic's accent node)
- Primary/brand: oklch(55% 0.14 260) — indigo-blue (CTA button, ring/focus color)
- Text: oklch(14% 0.005 260) light-mode fg / oklch(98% 0.003 260) dark-mode fg
- Display font: system-ui (no custom pairing chosen yet in the codebase — keep the video's type honest to that: clean system sans, not a borrowed display face)
- Body font: system-ui
- Strongest visual element: the dragon-cursor text-repel effect (About section) — real per-character radial repulsion + spring return, driven by actual cursor position

## Share copy (draft)
Built a cursor that text is scared of. Two sections into my portfolio and I already have a signature interaction — real physics, not a GIF.

## Audio direction
- Role: light, playful motion-matched accents over a clean upbeat bed — moderate SFX energy per the `default` tone
- Music: `happy-beats-business-moves-vol-9-by-ende-dot-app.mp3` (mid-energy, slightly laid-back — fits an engineering flex better than the more hyped vol-1)
- Music treatment: starts at 0 under the hook at ~0.30 volume, holds steady through the build, no dramatic swell — this is a craft flex, not a launch trailer
- Music cue guidance: preset read (114.84 BPM). Strong-cue locks: hook→reveal cut near 3.70s (0.99), accent-node landing near 10.54s (1.00, the video's biggest single beat), outro card entry near 15.81s. Beat-grid available every ~0.52s for any finer sequential taps Hyperframes wants for the node pop-ins.
- Audio-reactive treatment: subtle — the accent node's glow and the outro card's presence may breathe slightly with RMS; no waveform/equalizer visuals
- SFX posture: moderate, 3-5 cues total, motion-matched
- Audio-coupled moments: character-scatter skitter + spring "tick" on the repel effect (both passes), per-node pop tick on the network graphic with a distinct higher tick on the accent node, soft click/whoosh on scene transitions
- Restraint rule: never let SFX call attention to itself over the interaction it's underscoring — the repel effect and the graphic draw-in are the show, sound just confirms they're real

## Storyboard

### Scene 1 — Hook: the flinch — 3.0s
Recreate the About paragraph's real text ("...rhythm, restraint, and a reason for every beat...") on the site's actual background/text colors. A cursor drifts in from off-frame toward the line. As it nears, the closest 4-6 letters visibly repel outward (radial push, matching the real falloff curve) and spring back once the cursor passes — exactly the site's actual `usePointerRepulsion`/`falloff` behavior, no caption yet.
Sequential/interaction: yes — cursor moves left→right near the line; each character displaces and springs back individually as the cursor passes it, staggered by proximity.
Audio intent: curious, slightly uncanny — let the motion read as alive before any music hits hard.
Audio-coupled idea: soft skitter sound as letters scatter, a light spring "tick" as each one settles back.
Music: enters quiet under the scene, mid-energy bed, ~0.25-0.30 volume.
Transition mood: clean → Scene 2

### Scene 2 — Label — 2.3s
Text slams in over a hold on the still-quivering paragraph: "Text that's afraid of your cursor." Short, direct, no exclamation point needed.
Sequential/interaction: none
Audio intent: quick confirmation that what we just saw was intentional
Audio-coupled idea: a single soft pop/click as the line lands, timed to the ~3.70s strong cue
Music: steady bed continues
Transition mood: clean slide → Scene 3

### Scene 3 — Hero recreate — 6.3s
Recreate the Hero section left-to-right: "Founder, OmniteX" fades up small, then the headline "I build the intelligence behind machines that think." settles in, then the subhead "Right now, that's TwinLab — industrial digital twins for factories that can't afford downtime." Beside it, the node-and-edge network graphic draws in: edges trace first in sequence, then nodes pop in one by one, the orange accent node landing last with a snappy overshoot.
Sequential/interaction: yes — edges draw in staggered order, then nodes pop in staggered order, accent node explicitly last and biggest beat, timed to land on/near the ~10.54s strong cue.
Audio intent: build confidence — this is the real, working front page
Audio-coupled idea: light per-node pop ticks (accent it on the last 2-3 nodes rather than every node), one distinct higher-pitched tick on the accent node landing
Music: bed holds steady, no swell — restraint is the point
Transition mood: soft crossfade → Scene 4

### Scene 4 — Dragon cursor, closer pass — 4.2s
Return to the About section text, now framed tighter. Cursor sweeps directly across "rhythm, restraint" — a visible wave of characters scattering and springing back in sequence as the cursor travels. A small caption card appears at the bottom: "Real text. Real physics. Not a GIF."
Sequential/interaction: yes — wave of character displacement follows the cursor path word by word.
Audio intent: playful proof — reinforce that this is a live system responding to input, not a canned loop
Audio-coupled idea: denser skitter/spring layer than Scene 1, since the sweep covers more characters; caption card gets a soft drop-in tick
Music: steady bed continues
Transition mood: clean → Scene 5

### Scene 5 — Outro — 3.7s
Identity card centers on screen: name, "Founder, OmniteX," and a light honest line — "Two sections in. Building it live." No fake CTA, no download prompt — this is a portfolio, not a launch.
Sequential/interaction: none
Audio intent: warm, confident close — small, not a fireworks finish
Audio-coupled idea: one soft final accent as the card settles, timed near the ~15.81s beat-grid point
Music: bed fades out over the last ~1s
Transition mood: soft hold → end

**Music mood for this video:** upbeat, mid-energy, restrained — a craft flex, not a hype reel
**Audio summary:** A steady mid-energy bed runs under the whole video at low-moderate volume with no big swell; sparse, motion-matched SFX (skitter/spring ticks, node pops, soft transition clicks) confirm each interaction is real and responsive, landing its two biggest accents — the accent-node graphic reveal and the outro card — on the track's strongest nearby beats.
