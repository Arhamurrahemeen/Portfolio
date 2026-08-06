export interface FlightPoint {
  x: number
  y: number
  /** Heading in degrees, 0 = flying right, growing clockwise on screen. */
  angle: number
}

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

export interface FlightAnchors {
  /** Where the flight begins — the "My uncle" phrase, in scene coordinates. */
  start: { x: number; y: number }
  /** The paragraph box, in scene coordinates. */
  text: Rect
  /** The stats row the dragon strafes and burns, in scene coordinates. */
  stats: Rect
  sceneWidth: number
}

export type Point = readonly [number, number]

/**
 * Fraction of the flight after which the dragon is over the stats row and
 * breathing fire. The last two of the seven segments are the strafing run.
 */
export const STRAFE_START = 5 / 7

/**
 * Waypoints for: open at "My uncle", weave down through the paragraph, bank out
 * to the right edge, then strafe right-to-left across the stats row.
 *
 * These are waypoints, not bezier handles — the curve is interpolated through
 * them (see samplePath), so moving one is safe and cannot introduce a kink.
 */
export function buildWaypoints(a: FlightAnchors): Point[] {
  const { start, text, stats, sceneWidth } = a
  // The gap between the paragraph and the stats — the dragon banks through it.
  const gapY = (text.y + text.height + stats.y) / 2

  return [
    [start.x, start.y],
    [text.x + text.width * 0.28, text.y + text.height * 0.88],
    [text.x + text.width * 0.58, text.y + text.height * 0.16],
    [text.x + text.width * 0.92, text.y + text.height * 0.7],
    [sceneWidth * 0.97, gapY],
    // Strafe starts here, off the right end of the row, and runs leftwards.
    [stats.x + stats.width + 50, stats.y + stats.height * 0.5],
    [stats.x + stats.width * 0.5, stats.y + stats.height * 0.38],
    [stats.x - 45, stats.y + stats.height * 0.55],
  ]
}

function cubic(u: number, a: number, b: number, c: number, d: number): number {
  const v = 1 - u
  return v * v * v * a + 3 * v * v * u * b + 3 * v * u * u * c + u * u * u * d
}

function cubicSlope(u: number, a: number, b: number, c: number, d: number): number {
  const v = 1 - u
  return 3 * v * v * (b - a) + 6 * v * u * (c - b) + 3 * u * u * (d - c)
}

/**
 * Position and heading at `t` (0..1) along a Catmull-Rom spline through the
 * waypoints. Catmull-Rom is used rather than hand-placed bezier handles
 * precisely because it is smooth through every waypoint by construction —
 * hand-tuned handles have to be kept parallel across each join by eye, and
 * one wrong nudge shows up as the dragon snapping mid-flight.
 */
export function samplePath(t: number, points: Point[]): FlightPoint {
  if (points.length < 2) return { x: 0, y: 0, angle: 0 }

  const segments = points.length - 1
  const scaled = Math.min(1, Math.max(0, t)) * segments
  // At t=1 the floor lands one past the end; hold the final segment.
  const index = Math.min(segments - 1, Math.floor(scaled))
  const u = scaled - index

  const p1 = points[index]
  const p2 = points[index + 1]
  // Endpoints have no outside neighbour, so they double up on themselves.
  const p0 = points[index - 1] ?? p1
  const p3 = points[index + 2] ?? p2

  // Catmull-Rom expressed as a cubic bezier: the handles are a sixth of the
  // vector between a point's two neighbours, which is what makes the tangent
  // continuous across the joins.
  const b1x = p1[0] + (p2[0] - p0[0]) / 6
  const b1y = p1[1] + (p2[1] - p0[1]) / 6
  const b2x = p2[0] - (p3[0] - p1[0]) / 6
  const b2y = p2[1] - (p3[1] - p1[1]) / 6

  return {
    x: cubic(u, p1[0], b1x, b2x, p2[0]),
    y: cubic(u, p1[1], b1y, b2y, p2[1]),
    angle:
      (Math.atan2(
        cubicSlope(u, p1[1], b1y, b2y, p2[1]),
        cubicSlope(u, p1[0], b1x, b2x, p2[0]),
      ) *
        180) /
      Math.PI,
  }
}

/**
 * Rewrites `angle` to the revolution nearest `previous`, so a heading crossing
 * +/-180deg reads as a few more degrees of turn rather than a 358deg spin the
 * wrong way. The strafe flies leftwards, which sits exactly on that seam.
 */
export function unwrapAngle(angle: number, previous: number): number {
  let next = angle
  while (next - previous > 180) next -= 360
  while (next - previous < -180) next += 360
  return next
}
