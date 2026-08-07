import { useRef, useState, type PointerEvent } from 'react'
import { EASE, MOTION_ENERGY } from './motion'

const SPRING_BACK = { duration: 0.5, ease: EASE }
const INSTANT = { duration: 0 }

/**
 * Pulls an anchor toward the pointer while hovered, then eases back to rest
 * on pointer-leave. strengthX/strengthY scale how far it travels relative to
 * the pointer's offset from the element's center — the handoff's
 * translate(dx*0.25, dy*0.35).
 *
 * Plain useState, not a shared motion value: only ~5 elements on the whole
 * page use this (2 hero CTAs, 3 contact links), each reacting to its own
 * local pointermove — nothing like the sitewide per-frame cost that
 * pointer.ts's module-level motion values exist to avoid.
 */
export function useMagnetic(strengthX = 0.25 * MOTION_ENERGY, strengthY = 0.35 * MOTION_ENERGY) {
  const ref = useRef<HTMLAnchorElement>(null)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [transition, setTransition] = useState(INSTANT)

  const onPointerMove = (event: PointerEvent<HTMLAnchorElement>) => {
    const node = ref.current
    if (!node) return
    const rect = node.getBoundingClientRect()
    const dx = event.clientX - (rect.left + rect.width / 2)
    const dy = event.clientY - (rect.top + rect.height / 2)
    setTransition(INSTANT)
    setOffset({ x: dx * strengthX, y: dy * strengthY })
  }

  const onPointerLeave = () => {
    setTransition(SPRING_BACK)
    setOffset({ x: 0, y: 0 })
  }

  return { ref, animate: offset, transition, onPointerMove, onPointerLeave }
}
