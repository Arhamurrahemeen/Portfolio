import { useEffect, useState, type RefObject } from 'react'
import { useMotionValue, type MotionValue } from 'framer-motion'

export interface PointerRepulsion {
  mouseX: MotionValue<number>
  mouseY: MotionValue<number>
  active: boolean
}

export function usePointerRepulsion(
  containerRef: RefObject<HTMLElement | null>,
): PointerRepulsion {
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const [active, setActive] = useState(false)

  useEffect(() => {
    const node = containerRef.current
    if (!node) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    const handleMove = (event: PointerEvent) => {
      const rect = node.getBoundingClientRect()
      mouseX.set(event.clientX - rect.left)
      mouseY.set(event.clientY - rect.top)
    }
    const handleEnter = () => setActive(true)
    const handleLeave = () => setActive(false)

    node.addEventListener('pointermove', handleMove)
    node.addEventListener('pointerenter', handleEnter)
    node.addEventListener('pointerleave', handleLeave)
    return () => {
      node.removeEventListener('pointermove', handleMove)
      node.removeEventListener('pointerenter', handleEnter)
      node.removeEventListener('pointerleave', handleLeave)
    }
  }, [containerRef, mouseX, mouseY])

  return { mouseX, mouseY, active }
}
