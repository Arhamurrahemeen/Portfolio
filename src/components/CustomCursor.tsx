import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useLerpedPointer } from '../lib/pointer'

const HITBOX_SCALE = 2.4
// Selector for the About paragraph's repel-text, added in Task 9 — this
// attribute doesn't exist until then, so the 1.7x branch below is a
// harmless no-op until RepelText ships.
const REPEL_TEXT_SELECTOR = '[data-repel-text]'
const REPEL_SCALE = 1.7

export function CustomCursor() {
  const reduceMotion = useReducedMotion() ?? false
  const [enabled, setEnabled] = useState(false)
  const [scale, setScale] = useState(1)
  const { x, y } = useLerpedPointer()

  useEffect(() => {
    if (reduceMotion) return
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    setEnabled(fine.matches)
    const handleChange = () => setEnabled(fine.matches)
    fine.addEventListener('change', handleChange)
    return () => fine.removeEventListener('change', handleChange)
  }, [reduceMotion])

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
