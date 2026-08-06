import { useCallback, useEffect, useRef, useState } from 'react'
import {
  animate,
  useMotionValue,
  useMotionValueEvent,
  type AnimationPlaybackControls,
  type MotionValue,
} from 'framer-motion'
import { samplePath, unwrapAngle, STRAFE_START, type Point } from './flightPath'

export type FlightPhase = 'idle' | 'approach' | 'strafe'

const APPROACH_SECONDS = 2.4
const STRAFE_SECONDS = 1.6
/** How long the scorch lingers after the dragon has left the row. */
const SETTLE_SECONDS = 0.9

export interface DragonFlight {
  x: MotionValue<number>
  y: MotionValue<number>
  angle: MotionValue<number>
  phase: FlightPhase
}

/**
 * One scripted run per pointer entry: accelerate out of "My uncle", weave the
 * paragraph, bank off the right edge, then strafe the stats row breathing fire.
 * Re-entering the section plays it again; staying inside does not loop.
 *
 * `waypoints` must be referentially stable (memoise it against the measured
 * layout) — it is an effect dependency, and a fresh array every render would
 * restart the flight on every render.
 */
export function useDragonFlight(active: boolean, waypoints: Point[]): DragonFlight {
  const t = useMotionValue(0)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const angle = useMotionValue(0)
  const [phase, setPhase] = useState<FlightPhase>('idle')
  const played = useRef(false)
  const lastAngle = useRef(0)

  const apply = useCallback(
    (value: number) => {
      if (waypoints.length < 2) return
      const point = samplePath(value, waypoints)
      x.set(point.x)
      y.set(point.y)
      // Unwrapped, because the strafe flies leftwards and a raw atan2 heading
      // flips sign at +/-180 — the dragon would spin a full turn mid-run.
      const next = unwrapAngle(point.angle, lastAngle.current)
      lastAngle.current = next
      angle.set(next)
    },
    [waypoints, x, y, angle],
  )

  useMotionValueEvent(t, 'change', apply)

  // Park the dragon on the start of the path before the first run, and re-place
  // it if the layout is re-measured.
  useEffect(() => {
    apply(t.get())
  }, [apply, t])

  useEffect(() => {
    if (!active) {
      played.current = false
      setPhase('idle')
      return
    }
    // Latched for the length of one visit so the run cannot retrigger while
    // the pointer is still inside.
    if (played.current) return
    if (waypoints.length < 2) return
    played.current = true

    t.set(0)
    lastAngle.current = samplePath(0, waypoints).angle
    setPhase('approach')

    let strafe: AnimationPlaybackControls | undefined
    let settleTimer: ReturnType<typeof setTimeout>

    // easeIn, so the dragon lifts off the phrase and is at full speed by the
    // time it reaches the row — an ease-out would stall right as the linear
    // strafe takes over, and the seam between the two would be visible.
    const approach = animate(t, STRAFE_START, {
      duration: APPROACH_SECONDS,
      ease: 'easeIn',
      // onComplete rather than awaiting the controls: stop() leaves that
      // promise pending, so an exit mid-flight would never settle and the
      // dragon would be stranded on the next entry.
      onComplete: () => {
        setPhase('strafe')
        strafe = animate(t, 1, {
          duration: STRAFE_SECONDS,
          // Linear: a strafing run holds its speed across the row, otherwise
          // the fire bunches up over whichever stat it decelerates on.
          ease: 'linear',
          onComplete: () => {
            settleTimer = setTimeout(() => setPhase('idle'), SETTLE_SECONDS * 1000)
          },
        })
      },
    })

    return () => {
      approach.stop()
      strafe?.stop()
      clearTimeout(settleTimer)
    }
  }, [active, waypoints, t])

  return { x, y, angle, phase }
}
