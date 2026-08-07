import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { computeCharacterLayout, type PositionedChar } from '../repel-text/characterLayout'
import { falloff } from '../repel-text/falloff'

const RADIUS = 80
const STRENGTH = 24
const SPRING = { stiffness: 300, damping: 20 }

interface DragonCursorTextProps {
  text: string
  /** The dragon's position, in this component's own coordinate space. */
  originX: MotionValue<number>
  originY: MotionValue<number>
  /** True while the flight is running and the per-character layer is shown. */
  showDecorative: boolean
}

/**
 * The paragraph and its scatterable per-character twin. DragonScene owns the
 * flight and the dragon itself; this only renders text that gets shoved out of
 * the way by whatever position it is handed.
 */
export function DragonCursorText({
  text,
  originX,
  originY,
  showDecorative,
}: DragonCursorTextProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const paragraphRef = useRef<HTMLParagraphElement>(null)
  const [chars, setChars] = useState<PositionedChar[]>([])
  const reduceMotion = useReducedMotion() ?? false

  useEffect(() => {
    if (reduceMotion) return
    const node = containerRef.current
    const paragraph = paragraphRef.current
    if (!node || !paragraph) return

    const recompute = () => {
      // Measure/wrap with the real paragraph's actual rendered font metrics,
      // not a hardcoded guess — a mismatch here desyncs the decorative
      // layer's positions from where the real text actually sits.
      const style = window.getComputedStyle(paragraph)
      const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
      const lineHeight = parseFloat(style.lineHeight)
      setChars(computeCharacterLayout(text, font, node.clientWidth, lineHeight))
    }
    recompute()

    let timeout: ReturnType<typeof setTimeout>
    const observer = new ResizeObserver(() => {
      clearTimeout(timeout)
      timeout = setTimeout(recompute, 150)
    })
    observer.observe(node)
    return () => {
      clearTimeout(timeout)
      observer.disconnect()
    }
  }, [text, reduceMotion])

  return (
    <div ref={containerRef} className="relative">
      <p
        ref={paragraphRef}
        className="text-base leading-6"
        style={{ opacity: showDecorative ? 0 : 1, transition: 'opacity 0.2s' }}
      >
        {text}
      </p>

      {!reduceMotion && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{ opacity: showDecorative ? 1 : 0, transition: 'opacity 0.2s' }}
        >
          {chars.map((char, index) => (
            <Character key={index} char={char} originX={originX} originY={originY} />
          ))}
        </div>
      )}
    </div>
  )
}

function Character({
  char,
  originX,
  originY,
}: {
  char: PositionedChar
  originX: MotionValue<number>
  originY: MotionValue<number>
}) {
  const rawOffset = useTransform([originX, originY], (latest) => {
    const [ox, oy] = latest as [number, number]
    const dx = char.x - ox
    const dy = char.y - oy
    const distance = Math.hypot(dx, dy)
    if (distance === 0) return { x: 0, y: 0 }
    const push = falloff(distance, { radius: RADIUS, strength: STRENGTH })
    return { x: (dx / distance) * push, y: (dy / distance) * push }
  })
  const rawOffsetX = useTransform(rawOffset, (offset) => offset.x)
  const rawOffsetY = useTransform(rawOffset, (offset) => offset.y)

  const springX = useSpring(rawOffsetX, SPRING)
  const springY = useSpring(rawOffsetY, SPRING)
  const x = useTransform(springX, (value) => char.x + value)
  const y = useTransform(springY, (value) => char.y + value)

  return (
    <motion.span style={{ position: 'absolute', left: 0, top: 0, x, y }}>
      {char.char}
    </motion.span>
  )
}
