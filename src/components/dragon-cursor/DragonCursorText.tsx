import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { computeCharacterLayout, type PositionedChar } from './characterLayout'
import { usePointerRepulsion } from './usePointerRepulsion'
import { falloff } from './falloff'
import { DragonCursor } from './DragonCursor'

const RADIUS = 80
const STRENGTH = 24
const SPRING = { stiffness: 300, damping: 20 }

interface DragonCursorTextProps {
  text: string
}

export function DragonCursorText({ text }: DragonCursorTextProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const paragraphRef = useRef<HTMLParagraphElement>(null)
  const [chars, setChars] = useState<PositionedChar[]>([])
  const { mouseX, mouseY, active } = usePointerRepulsion(containerRef)

  const reduceMotion = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )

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

  const showDecorative = active && !reduceMotion

  return (
    <div
      ref={containerRef}
      className="relative"
      style={{ cursor: showDecorative ? 'none' : 'auto' }}
    >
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
            <Character key={index} char={char} mouseX={mouseX} mouseY={mouseY} />
          ))}
          <DragonCursor mouseX={mouseX} mouseY={mouseY} visible={showDecorative} />
        </div>
      )}
    </div>
  )
}

function Character({
  char,
  mouseX,
  mouseY,
}: {
  char: PositionedChar
  mouseX: MotionValue<number>
  mouseY: MotionValue<number>
}) {
  const rawOffset = useTransform([mouseX, mouseY], (latest) => {
    const [mx, my] = latest as [number, number]
    const dx = char.x - mx
    const dy = char.y - my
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
