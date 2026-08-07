import { VOICING_MIDI, midiToFrequency, renderBlip, renderPluck } from './synth'

const STORAGE_KEY = 'portfolio:sound-muted'
// A click fires on every press, so full scale would be fatiguing.
const CLICK_GAIN = 0.35
const NOTE_GAIN = 0.25
const CLICK_SECONDS = 0.03
const CLICK_RELEASE = 0.05
const HITBOX_GAIN = 0.3

let context: AudioContext | null = null
let pluckCache: (AudioBuffer | undefined)[] = []
let blipBuffer: AudioBuffer | undefined

function readStored(): string | null {
  // Private-mode browsers throw on localStorage access.
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

function loadMuted(): boolean {
  // Silent until asked for: a visitor who has never chosen gets no sound, and
  // SoundToggle pulses to invite the choice. Only an explicit '0' unmutes, so
  // a returning visitor keeps whichever side they picked.
  return readStored() !== '0'
}

// Whether the visitor has ever made a choice. Drives the toggle's pulse.
export function hasChosen(): boolean {
  return readStored() !== null
}

let muted = loadMuted()

export function isMuted(): boolean {
  return muted
}

export function setMuted(next: boolean): void {
  muted = next
  try {
    localStorage.setItem(STORAGE_KEY, next ? '1' : '0')
  } catch {
    // Nothing to do — the in-memory flag still works for this session.
  }
}

// Created lazily, never at module load: constructing an AudioContext before a
// user gesture leaves it suspended and, in some browsers, logs a warning.
function getContext(): AudioContext | null {
  if (context) return context
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  context = new Ctor()
  return context
}

export function playClick(): void {
  if (muted) return
  const ctx = getContext()
  if (!ctx) return
  void ctx.resume()

  const frames = Math.floor(ctx.sampleRate * CLICK_SECONDS)
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1

  const source = ctx.createBufferSource()
  source.buffer = buffer

  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 1200
  filter.Q.value = 1

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(CLICK_GAIN, ctx.currentTime)
  // exponentialRamp cannot reach 0 — 0.001 is inaudible and is the standard
  // way to fake a true exponential decay to silence.
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + CLICK_RELEASE)

  source.connect(filter).connect(gain).connect(ctx.destination)
  source.start()
  source.stop(ctx.currentTime + CLICK_RELEASE)
}

export function playHitbox(): void {
  if (muted) return
  const ctx = getContext()
  if (!ctx) return
  void ctx.resume()

  if (!blipBuffer) {
    const samples = renderBlip(ctx.sampleRate)
    blipBuffer = ctx.createBuffer(1, samples.length, ctx.sampleRate)
    blipBuffer.getChannelData(0).set(samples)
  }

  const source = ctx.createBufferSource()
  source.buffer = blipBuffer
  const gain = ctx.createGain()
  gain.gain.value = HITBOX_GAIN
  source.connect(gain).connect(ctx.destination)
  source.start()
}

export function playNote(index: number): void {
  if (muted) return
  const midi = VOICING_MIDI[index]
  if (midi === undefined) return
  // Only play on an already-running context. Creating or resuming one here
  // would build an AudioContext with no user gesture, and scheduling on a
  // suspended context pins every note at currentTime 0 — they would then all
  // fire together on the visitor's first press and clip the output.
  if (!context || context.state !== 'running') return
  const ctx = context

  // Render each note once and reuse the buffer — Karplus-Strong over two
  // seconds is ~88k samples, not something to recompute per scroll.
  let buffer = pluckCache[index]
  if (!buffer) {
    const samples = renderPluck(ctx.sampleRate, midiToFrequency(midi))
    buffer = ctx.createBuffer(1, samples.length, ctx.sampleRate)
    buffer.getChannelData(0).set(samples)
    pluckCache[index] = buffer
  }

  const source = ctx.createBufferSource()
  source.buffer = buffer
  const gain = ctx.createGain()
  gain.gain.value = NOTE_GAIN
  source.connect(gain).connect(ctx.destination)
  source.start()
}

// Called when the visitor unmutes. This cannot be left to the delegated
// listener below: pointerdown fires before click, so at that moment `muted` is
// still true and playClick() returns without ever building a context. playNote
// then refuses to create or resume one itself (see above), so every section
// note would silently no-op forever. resume() is async, hence the then() —
// scheduling before the context is running is exactly the clipping bug.
export function unlockAudio(): void {
  void getContext()
    ?.resume()
    .then(() => playNote(0))
}

let initialised = false

export function initAudio(): void {
  if (initialised) return
  initialised = true
  // ONE delegated listener covers every current and future link and button,
  // so no component needs click-sound wiring. It doubles as the user gesture
  // that unlocks a suspended AudioContext.
  document.addEventListener('pointerdown', (event) => {
    const target = event.target as HTMLElement | null
    // HitboxLayer owns the sound for these — see playHitbox above. Without
    // this check every hitbox click would fire both the generic click and
    // the blip.
    if (target?.closest('[data-hitbox]')) return
    if (target?.closest('a, button')) playClick()
  })
}
