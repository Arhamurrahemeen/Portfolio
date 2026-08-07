import { describe, expect, it } from 'vitest'
import { SECTIONS } from '../content/sections'
import { VOICING_MIDI, midiToFrequency, renderBlip, renderPluck } from './synth'

describe('midiToFrequency', () => {
  it('anchors A4 at 440Hz', () => {
    expect(midiToFrequency(69)).toBeCloseTo(440, 6)
  })

  it('doubles an octave up', () => {
    expect(midiToFrequency(81)).toBeCloseTo(880, 6)
  })

  it('matches known guitar pitches', () => {
    expect(midiToFrequency(40)).toBeCloseTo(82.41, 2) // E2, low E string
    expect(midiToFrequency(64)).toBeCloseTo(329.63, 2) // E4, high E string
  })
})

describe('VOICING_MIDI', () => {
  it('has exactly one note per section', () => {
    expect(VOICING_MIDI.length).toBe(SECTIONS.length)
  })

  it('ascends strictly', () => {
    for (let i = 1; i < VOICING_MIDI.length; i++) {
      expect(VOICING_MIDI[i]).toBeGreaterThan(VOICING_MIDI[i - 1])
    }
  })
})

describe('renderPluck', () => {
  const SAMPLE_RATE = 44100

  function peak(buffer: Float32Array, from: number, to: number): number {
    let max = 0
    for (let i = from; i < to; i++) max = Math.max(max, Math.abs(buffer[i]))
    return max
  }

  it('renders the requested duration', () => {
    expect(renderPluck(SAMPLE_RATE, 220, 1).length).toBe(SAMPLE_RATE)
  })

  it('stays within -1..1', () => {
    const buffer = renderPluck(SAMPLE_RATE, 220, 1)
    for (let i = 0; i < buffer.length; i++) {
      expect(Math.abs(buffer[i])).toBeLessThanOrEqual(1)
    }
  })

  // The load-bearing test. A damping coefficient at or above 1 makes the
  // delay line gain energy every pass, and the "note" ships as a
  // full-volume screech. This fails loudly if that ever regresses.
  it('decays over its length', () => {
    const buffer = renderPluck(SAMPLE_RATE, 220, 1)
    const tenth = Math.floor(buffer.length / 10)
    const first = peak(buffer, 0, tenth)
    const last = peak(buffer, buffer.length - tenth, buffer.length)
    expect(last).toBeLessThan(first)
  })
})

describe('renderBlip', () => {
  const SAMPLE_RATE = 44100

  function peak(buffer: Float32Array, from: number, to: number): number {
    let max = 0
    for (let i = from; i < to; i++) max = Math.max(max, Math.abs(buffer[i]))
    return max
  }

  it('renders the requested duration', () => {
    expect(renderBlip(SAMPLE_RATE, 0.1).length).toBe(Math.floor(SAMPLE_RATE * 0.1))
  })

  it('stays within -1..1', () => {
    const buffer = renderBlip(SAMPLE_RATE, 0.1)
    for (let i = 0; i < buffer.length; i++) {
      expect(Math.abs(buffer[i])).toBeLessThanOrEqual(1)
    }
  })

  it('decays over its length', () => {
    const buffer = renderBlip(SAMPLE_RATE, 0.1)
    const tenth = Math.floor(buffer.length / 10)
    const first = peak(buffer, 0, tenth)
    const last = peak(buffer, buffer.length - tenth, buffer.length)
    expect(last).toBeLessThan(first)
  })
})
