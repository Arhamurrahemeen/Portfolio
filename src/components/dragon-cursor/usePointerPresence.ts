import { useEffect, useState, type RefObject } from 'react'

/**
 * Whether a real pointer is currently inside the element. The dragon flies a
 * scripted path, so only entry and exit matter — pointer position no longer
 * drives anything.
 */
export function usePointerPresence(containerRef: RefObject<HTMLElement | null>): boolean {
  const [active, setActive] = useState(false)

  useEffect(() => {
    const node = containerRef.current
    if (!node) return
    // Touch and coarse pointers get the plain paragraph: there is no hover to
    // enter with, and a flight that never triggers is worse than none.
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    const handleEnter = () => setActive(true)
    const handleLeave = () => setActive(false)

    node.addEventListener('pointerenter', handleEnter)
    node.addEventListener('pointerleave', handleLeave)
    return () => {
      node.removeEventListener('pointerenter', handleEnter)
      node.removeEventListener('pointerleave', handleLeave)
    }
  }, [containerRef])

  return active
}
