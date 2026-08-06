import { motion, useTransform, type MotionValue } from 'framer-motion'
import { DragonBody } from './DragonBody'
import { FLAME_FILTER } from './DragonFilters'

interface DragonCursorProps {
  x: MotionValue<number>
  y: MotionValue<number>
  angle: MotionValue<number>
  visible: boolean
  burning: boolean
}

// At 72 the ink detail collapsed into a bird-sized squiggle and the body wave
// was too small to perceive. This is the most likely knob to want tuning.
const SIZE = 96
// The art is 160x124, so the box is wider than it is tall and the two axes
// need different half-offsets to sit centred on the path.
const HEIGHT = SIZE * (124 / 160)
// The dragon is already drawn flying down-and-right, so its heading is not 0
// when unrotated. Subtracting this lines the art up with the path tangent.
// Measured off the asset: the angle from the opaque centroid (96,63) to the
// head at the rightmost opaque pixel (135,83) is 28deg. It is a calibration
// knob for this artwork, not a derived constant — re-measure if the art
// changes, and nudge it by eye if the dragon looks like it is crabbing.
const ART_HEADING = 28
// Where the mouth sits in the unrotated sprite, as a fraction of the box.
const MOUTH_X = 0.84
const MOUTH_Y = 0.66

export function DragonCursor({ x, y, angle, visible, burning }: DragonCursorProps) {
  const left = useTransform(x, (value) => value - SIZE / 2)
  const top = useTransform(y, (value) => value - HEIGHT / 2)
  const rotate = useTransform(angle, (value) => value - ART_HEADING)

  return (
    <motion.div
      style={{ position: 'absolute', left: 0, top: 0, x: left, y: top, rotate, pointerEvents: 'none' }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.15 }}
    >
      <DragonBody width={SIZE} height={HEIGHT} active={visible} />

      <Flame burning={burning} />
    </motion.div>
  )
}

/**
 * Two stacked gradient plumes pushed through the turbulence filter: a broad
 * orange body and a hotter, shorter core. The ragged edges come entirely from
 * the displacement — the gradients themselves are smooth ellipses, which is
 * why a single un-filtered one read as a blob.
 *
 * Kept mounted and driven by opacity rather than conditionally rendered: the
 * flame burns for the whole strafe, so it has to flicker in place and fade
 * out, not pop in and vanish.
 */
const PLUME_W = SIZE * 1.7
const PLUME_H = SIZE * 0.68

function Flame({ burning }: { burning: boolean }) {
  const plume = {
    position: 'absolute' as const,
    left: 0,
    // Grow out of the mouth rather than the plume's own centre, which would
    // leave the first frames detached from the head.
    transformOrigin: 'left center',
    borderRadius: '50%',
  }

  return (
    <motion.span
      aria-hidden="true"
      style={{
        position: 'absolute',
        left: SIZE * MOUTH_X,
        top: HEIGHT * MOUTH_Y - PLUME_H / 2,
        // A real box, not 0x0: a CSS filter region is derived from the
        // element's own box, so a zero-sized container collapses the region
        // and the filtered flame disappears entirely.
        width: PLUME_W,
        height: PLUME_H,
        filter: `url(#${FLAME_FILTER})`,
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: burning ? 1 : 0 }}
      transition={{ duration: burning ? 0.12 : 0.25 }}
    >
      {/* Outer plume — the reach and the colour. */}
      <motion.span
        style={{
          ...plume,
          top: 0,
          width: PLUME_W,
          height: PLUME_H,
          background:
            'radial-gradient(closest-side, oklch(78% 0.2 55 / 0.85), oklch(65% 0.22 38 / 0.5) 55%, transparent 100%)',
        }}
        animate={burning ? { scaleX: [0.9, 1.12, 0.97], scaleY: [0.85, 1.08, 0.92] } : { scaleX: 0.2 }}
        transition={
          burning
            ? { duration: 0.42, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }
            : { duration: 0.2 }
        }
      />
      {/* Inner core — hotter, shorter, flickering out of phase with the outer
          plume so the two never pulse together and read as one solid shape. */}
      <motion.span
        style={{
          ...plume,
          top: PLUME_H / 2 - (SIZE * 0.34) / 2,
          width: SIZE * 0.95,
          height: SIZE * 0.34,
          background:
            'radial-gradient(closest-side, oklch(97% 0.06 95 / 0.95), oklch(88% 0.18 75 / 0.7) 50%, transparent 100%)',
        }}
        animate={burning ? { scaleX: [1.05, 0.88, 1.15], scaleY: [0.95, 1.1, 0.9] } : { scaleX: 0.2 }}
        transition={
          burning
            ? { duration: 0.31, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }
            : { duration: 0.2 }
        }
      />
    </motion.span>
  )
}
