import { motion, useTransform, type MotionValue } from 'framer-motion'
import { DragonSvgPlaceholder } from './DragonSvgPlaceholder'

interface DragonCursorProps {
  mouseX: MotionValue<number>
  mouseY: MotionValue<number>
  visible: boolean
}

const SIZE = 48

export function DragonCursor({ mouseX, mouseY, visible }: DragonCursorProps) {
  const x = useTransform(mouseX, (value) => value - SIZE / 2)
  const y = useTransform(mouseY, (value) => value - SIZE / 2)

  return (
    <motion.div
      style={{ position: 'absolute', left: 0, top: 0, x, y, pointerEvents: 'none' }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.15 }}
    >
      <DragonSvgPlaceholder />
    </motion.div>
  )
}
