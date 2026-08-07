import { useEffect, useRef, useState } from 'react'
import { motion, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { computeCharacterLayout, type PositionedChar } from './characterLayout'
import { falloff } from './falloff'
import { pointerX, pointerY } from '../../lib/pointer'

const RADIUS = 64
const STRENGTH = 24
const SPRING = { stiffness: 300, damping: 20 }

interface RepelTextProps {
  text: string
  className?: string
}

/**
 * Renders `text` twice: a plain paragraph for layout/accessibility, and an
 * absolutely-positioned per-character twin that pushes away from the real
 * cursor within RADIUS and springs back once the pointer leaves. Extracted
 * from the former dragon cursor's DragonCursorText — same layout/falloff
 * math, now driven by the live pointer instead of a scripted flight path.
 */
export function RepelText({ text, className = '' }: RepelTextProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const paragraphRef = useRef<HTMLParagraphElement>(null)
  const [chars, setChars] = useState<PositionedChar[]>([])
  const [hovering, setHovering] = useState(false)
  // framer-motion's useReducedMotion() only reads the media query once at
  // mount and never subscribes to changes, so a mid-session OS/DevTools
  // toggle wouldn't be caught. Track it ourselves via a matchMedia `change`
  // listener instead (same pattern as CustomCursor).
  const [reduceMotion, setReduceMotion] = useState(false)

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduceMotion(motionQuery.matches)
    const handleMotionChange = () => setReduceMotion(motionQuery.matches)
    motionQuery.addEventListener('change', handleMotionChange)
    return () => motionQuery.removeEventListener('change', handleMotionChange)
  }, [])

  // Pointer position translated into the paragraph's own coordinate space,
  // matching where computeCharacterLayout places each character.
  const originX = useTransform(
    pointerX,
    (value) => value - (containerRef.current?.getBoundingClientRect().left ?? 0),
  )
  const originY = useTransform(
    pointerY,
    (value) => value - (containerRef.current?.getBoundingClientRect().top ?? 0),
  )

  useEffect(() => {
    if (reduceMotion) return
    const node = containerRef.current
    const paragraph = paragraphRef.current
    if (!node || !paragraph) return

    const recompute = () => {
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

  if (reduceMotion) {
    return (
      <p data-repel-text className={className}>
        {text}
      </p>
    )
  }

  return (
    <div
      ref={containerRef}
      data-repel-text
      className={`relative ${className}`}
      onPointerEnter={() => setHovering(true)}
      onPointerLeave={() => setHovering(false)}
    >
      <p ref={paragraphRef} style={{ opacity: hovering ? 0 : 1, transition: 'opacity 0.2s' }}>
        {text}
      </p>
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{ opacity: hovering ? 1 : 0, transition: 'opacity 0.2s' }}
      >
        {chars.map((char, index) => (
          <Character key={index} char={char} originX={originX} originY={originY} active={hovering} />
        ))}
      </div>
    </div>
  )
}

function Character({
  char,
  originX,
  originY,
  active,
}: {
  char: PositionedChar
  originX: MotionValue<number>
  originY: MotionValue<number>
  active: boolean
}) {
  const rawOffset = useTransform([originX, originY], (latest) => {
    if (!active) return { x: 0, y: 0 }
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
