import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useLerpedPointer } from '../lib/pointer'

const HITBOX_SCALE = 2.4
// Selector for the About paragraph's repel-text, added in Task 9 — this
// attribute doesn't exist until then, so the 1.7x branch below is a
// harmless no-op until RepelText ships.
const REPEL_TEXT_SELECTOR = '[data-repel-text]'
const REPEL_SCALE = 1.7

export function CustomCursor() {
  // framer-motion's useReducedMotion() only reads the media query once at
  // mount and never subscribes to changes, so a mid-session OS/DevTools
  // toggle wouldn't be caught. Track both queries ourselves via matchMedia
  // `change` listeners so either one flipping re-evaluates `enabled`.
  const [pointerFine, setPointerFine] = useState(false)
  const [reduceMotion, setReduceMotion] = useState(false)
  const [scale, setScale] = useState(1)
  const { x, y } = useLerpedPointer()
  const enabled = pointerFine && !reduceMotion

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPointerFine(fine.matches)
    setReduceMotion(motionQuery.matches)
    const handleFineChange = () => setPointerFine(fine.matches)
    const handleMotionChange = () => setReduceMotion(motionQuery.matches)
    fine.addEventListener('change', handleFineChange)
    motionQuery.addEventListener('change', handleMotionChange)
    return () => {
      fine.removeEventListener('change', handleFineChange)
      motionQuery.removeEventListener('change', handleMotionChange)
    }
  }, [])

  useEffect(() => {
    if (!enabled) return
    document.body.classList.add('cursor-none')

    const handleOver = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null
      if (target?.closest(REPEL_TEXT_SELECTOR)) setScale(REPEL_SCALE)
      else if (target?.closest('[data-hitbox], a, button')) setScale(HITBOX_SCALE)
      else setScale(1)
    }
    document.addEventListener('pointerover', handleOver)
    return () => {
      document.body.classList.remove('cursor-none')
      document.removeEventListener('pointerover', handleOver)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <motion.div
      aria-hidden="true"
      className="fixed left-0 top-0 z-[200] pointer-events-none"
      style={{ x, y, translateX: '-50%', translateY: '-50%' }}
    >
      <motion.div
        className="rounded-full border border-[var(--color-fg)]"
        style={{ width: 22, height: 22 }}
        animate={{ scale }}
        transition={{ duration: 0.15 }}
      />
      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 block h-2 w-px bg-[var(--color-fg)]" />
      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 block h-px w-2 bg-[var(--color-fg)]" />
    </motion.div>
  )
}
