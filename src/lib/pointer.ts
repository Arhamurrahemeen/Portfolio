import { motionValue, useAnimationFrame, useMotionValue, type MotionValue } from 'framer-motion'

// Module-level singletons: one pointermove listener for the whole page,
// shared by CustomCursor, RepelText, and the Cars tilt card — mirrors
// audio.ts's lazily-installed, single-listener style.
export const pointerX = motionValue(0)
export const pointerY = motionValue(0)

let installed = false

export function initPointer(): void {
  if (installed) return
  installed = true
  window.addEventListener('pointermove', (event) => {
    pointerX.set(event.clientX)
    pointerY.set(event.clientY)
  })
}

const LERP_FACTOR = 0.2

/**
 * A trailing copy of the raw pointer position, eased 20% of the remaining
 * distance per frame — the handoff's cursor-ring "lerps toward the real
 * pointer position at 0.2 easing per frame", not a physics spring.
 */
export function useLerpedPointer(): { x: MotionValue<number>; y: MotionValue<number> } {
  const x = useMotionValue(pointerX.get())
  const y = useMotionValue(pointerY.get())

  useAnimationFrame(() => {
    x.set(x.get() + (pointerX.get() - x.get()) * LERP_FACTOR)
    y.set(y.get() + (pointerY.get() - y.get()) * LERP_FACTOR)
  })

  return { x, y }
}
