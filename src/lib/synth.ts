// Pure synthesis math. No browser APIs and no React — this module must stay
// importable from a plain node test environment.

// Em add9, open voicing, low to high: E2 B2 E3 G3 B3 E4 F#4.
// One entry per SECTIONS entry — section N plays note N, so scrolling the
// page top to bottom plays the voicing as a phrase.
export const VOICING_MIDI = [40, 47, 52, 55, 59, 64, 66] as const

export function midiToFrequency(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12)
}

export const DAMPING = 0.996
export const NOTE_SECONDS = 2.0

/**
 * Karplus-Strong plucked string.
 *
 * A delay line one period long is filled with noise, then repeatedly fed
 * back through a two-sample average. That average is a one-pole lowpass, so
 * high frequencies die first and the tone decays from bright to mellow the
 * way a real string does.
 *
 * `damping` MUST stay below 1. Averaging two values in -1..1 stays in -1..1,
 * and multiplying by damping < 1 shrinks it, so the output is bounded and
 * decaying by construction. At damping >= 1 it grows instead — a screech at
 * full volume.
 */
export function renderPluck(
  sampleRate: number,
  frequency: number,
  seconds: number = NOTE_SECONDS,
  damping: number = DAMPING,
): Float32Array {
  const period = Math.max(2, Math.round(sampleRate / frequency))
  const delay = new Float32Array(period)
  for (let i = 0; i < period; i++) delay[i] = Math.random() * 2 - 1

  const total = Math.floor(sampleRate * seconds)
  const out = new Float32Array(total)
  for (let i = 0; i < total; i++) {
    const index = i % period
    out[i] = delay[index]
    delay[index] = damping * 0.5 * (delay[index] + delay[(index + 1) % period])
  }
  return out
}

export const BLIP_SECONDS = 0.09
export const BLIP_START_FREQ = 880
export const BLIP_END_FREQ = 220

/**
 * The hitbox click "blip": a square wave swept from BLIP_START_FREQ down to
 * BLIP_END_FREQ, linearly faded out over the same window.
 *
 * Phase is accumulated per-sample (phase += freq / sampleRate) rather than
 * computed as sin(2*pi*freq(t)*t) — the latter is only correct for a
 * constant frequency; integrating the instantaneous frequency is what keeps
 * a swept tone's phase continuous instead of clicking at every sample.
 *
 * Bounded and decaying by construction: `wave` is always exactly -1 or 1,
 * and `envelope` falls linearly from 1 to 0, so their product never leaves
 * -1..1 and its peak strictly falls as `envelope` does.
 */
export function renderBlip(sampleRate: number, seconds: number = BLIP_SECONDS): Float32Array {
  const total = Math.floor(sampleRate * seconds)
  const out = new Float32Array(total)
  let phase = 0
  for (let i = 0; i < total; i++) {
    const progress = i / total
    const freq = BLIP_START_FREQ + (BLIP_END_FREQ - BLIP_START_FREQ) * progress
    phase += freq / sampleRate
    const wave = Math.sin(2 * Math.PI * phase) >= 0 ? 1 : -1
    const envelope = 1 - progress
    out[i] = wave * envelope
  }
  return out
}
