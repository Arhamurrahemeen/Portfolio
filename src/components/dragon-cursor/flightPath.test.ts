import { describe, expect, it } from 'vitest'
import {
  buildWaypoints,
  samplePath,
  unwrapAngle,
  STRAFE_START,
  type FlightAnchors,
} from './flightPath'

// Roughly the real About section at desktop width: a 672px paragraph, a gap,
// then a wider stats row beneath it.
const ANCHORS: FlightAnchors = {
  start: { x: 0, y: 8 },
  text: { x: 0, y: 0, width: 672, height: 120 },
  stats: { x: 0, y: 184, width: 780, height: 76 },
  sceneWidth: 830,
}

const POINTS = buildWaypoints(ANCHORS)
const at = (t: number) => samplePath(t, POINTS)
const samples = (n: number) => Array.from({ length: n + 1 }, (_, i) => at(i / n))

describe('buildWaypoints', () => {
  it('opens at the "My uncle" anchor', () => {
    expect(at(0).x).toBeCloseTo(ANCHORS.start.x)
    expect(at(0).y).toBeCloseTo(ANCHORS.start.y)
  })

  it('reaches out to the right edge of the scene', () => {
    const maxX = Math.max(...samples(400).map((p) => p.x))
    expect(maxX).toBeGreaterThan(ANCHORS.sceneWidth * 0.9)
  })

  it('finishes past the left end of the stats row', () => {
    const end = at(1)
    expect(end.x).toBeLessThan(ANCHORS.stats.x)
    expect(end.y).toBeGreaterThan(ANCHORS.stats.y)
    expect(end.y).toBeLessThan(ANCHORS.stats.y + ANCHORS.stats.height)
  })

  it('crosses the whole stats row during the strafe, right to left', () => {
    const strafe = Array.from({ length: 101 }, (_, i) =>
      at(STRAFE_START + (i / 100) * (1 - STRAFE_START)),
    )
    // Starts right of the last stat and ends left of the first.
    expect(strafe[0].x).toBeGreaterThan(ANCHORS.stats.x + ANCHORS.stats.width)
    expect(strafe[strafe.length - 1].x).toBeLessThan(ANCHORS.stats.x)
    // Monotonically leftwards — a backtrack would scorch the same stat twice.
    for (let i = 1; i < strafe.length; i++) {
      expect(strafe[i].x).toBeLessThan(strafe[i - 1].x)
    }
  })

  it('keeps the strafe inside the stats row band so the fire lands on it', () => {
    const strafe = Array.from({ length: 101 }, (_, i) =>
      at(STRAFE_START + (i / 100) * (1 - STRAFE_START)),
    )
    for (const p of strafe) {
      expect(p.y).toBeGreaterThan(ANCHORS.stats.y - 20)
      expect(p.y).toBeLessThan(ANCHORS.stats.y + ANCHORS.stats.height + 20)
    }
  })

  it('spends the approach above the stats row', () => {
    const approach = Array.from({ length: 100 }, (_, i) => at((i / 100) * STRAFE_START * 0.9))
    for (const p of approach) {
      expect(p.y).toBeLessThan(ANCHORS.stats.y + ANCHORS.stats.height)
    }
  })

  it('is continuous — no teleporting between segments', () => {
    const pts = samples(1200)
    let maxStep = 0
    for (let i = 1; i < pts.length; i++) {
      maxStep = Math.max(maxStep, Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y))
    }
    expect(maxStep).toBeLessThan(ANCHORS.sceneWidth / 40)
  })

  it('turns smoothly, with no heading snap at the joins', () => {
    const pts = samples(1200)
    let maxTurn = 0
    for (let i = 1; i < pts.length; i++) {
      let delta = Math.abs(pts[i].angle - pts[i - 1].angle)
      if (delta > 180) delta = 360 - delta
      maxTurn = Math.max(maxTurn, delta)
    }
    expect(maxTurn).toBeLessThan(15)
  })

  it('clamps out-of-range t instead of flying off', () => {
    expect(at(-1)).toEqual(at(0))
    expect(at(2)).toEqual(at(1))
  })

  it('scales with the scene rather than assuming a fixed size', () => {
    const doubled = buildWaypoints({
      start: { x: 0, y: 16 },
      text: { x: 0, y: 0, width: 1344, height: 240 },
      stats: { x: 0, y: 368, width: 1560, height: 152 },
      sceneWidth: 1660,
    })
    // Not exactly 2x: the clearances either side of the stats row are fixed
    // pixel margins on purpose, so the dragon clears the row by the same
    // visual distance at every viewport. Everything else is proportional.
    expect(samplePath(0.5, doubled).x / at(0.5).x).toBeCloseTo(2, 1)
    expect(samplePath(0.5, doubled).y / at(0.5).y).toBeCloseTo(2, 1)
  })
})

describe('unwrapAngle', () => {
  it('leaves an angle already near the previous one alone', () => {
    expect(unwrapAngle(10, 5)).toBe(10)
  })

  it('carries a heading across the +/-180 seam without a full spin', () => {
    // Flying left: atan2 flips from 179 to -179, which is 2deg of real turn.
    expect(unwrapAngle(-179, 179)).toBe(181)
    expect(unwrapAngle(179, -179)).toBe(-181)
  })

  it('keeps the flight monotonic through the leftward turn', () => {
    let previous = at(0).angle
    let unwrapped = previous
    let maxJump = 0
    for (let i = 1; i <= 1200; i++) {
      const next = unwrapAngle(at(i / 1200).angle, previous)
      maxJump = Math.max(maxJump, Math.abs(next - unwrapped))
      unwrapped = next
      previous = next
    }
    expect(maxJump).toBeLessThan(15)
  })
})
