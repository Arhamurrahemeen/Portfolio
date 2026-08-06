import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { motion, useReducedMotion, useTransform } from 'framer-motion'
import { fadeUp, staggerContainer } from '../../lib/motion'
import { DragonCursorText } from './DragonCursorText'
import { DragonCursor } from './DragonCursor'
import { DragonFilters, SCORCH_FILTER } from './DragonFilters'
import { usePointerPresence } from './usePointerPresence'
import { useDragonFlight } from './useDragonFlight'
import { buildWaypoints, type FlightAnchors, type Rect } from './flightPath'

/** The flight opens on this phrase, so it has to exist in `text`. */
const ANCHOR_PHRASE = 'My uncle'

interface DragonSceneProps {
  text: string
  /** The element the dragon strafes and scorches — the stats row. */
  burnTargetRef: RefObject<HTMLElement | null>
  children: ReactNode
}

const EMPTY_RECT: Rect = { x: 0, y: 0, width: 0, height: 0 }

export function DragonScene({ text, burnTargetRef, children }: DragonSceneProps) {
  const sceneRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion() ?? false
  const active = usePointerPresence(sceneRef)

  const [anchors, setAnchors] = useState<FlightAnchors | null>(null)

  useEffect(() => {
    if (reduceMotion) return
    const scene = sceneRef.current
    const textBox = textRef.current
    if (!scene || !textBox) return

    const measure = () => {
      const burn = burnTargetRef.current
      const paragraph = textBox.querySelector('p')
      if (!burn || !paragraph) return
      const sceneRect = scene.getBoundingClientRect()
      const toLocal = (rect: DOMRect): Rect => ({
        x: rect.left - sceneRect.left,
        y: rect.top - sceneRect.top,
        width: rect.width,
        height: rect.height,
      })

      const textRect = toLocal(textBox.getBoundingClientRect())
      // Union of the individual gauges, not the <dl> box: the list is a block
      // and so spans the full column width, which would send the dragon
      // strafing a long stretch of empty space right of the last stat and
      // scorch nothing.
      const gauges = [...burn.children].map((child) => child.getBoundingClientRect())
      const statsRect = gauges.length
        ? toLocal(
            new DOMRect(
              Math.min(...gauges.map((g) => g.left)),
              Math.min(...gauges.map((g) => g.top)),
              Math.max(...gauges.map((g) => g.right)) - Math.min(...gauges.map((g) => g.left)),
              Math.max(...gauges.map((g) => g.bottom)) - Math.min(...gauges.map((g) => g.top)),
            ),
          )
        : toLocal(burn.getBoundingClientRect())
      const phrase = measurePhrase(paragraph, ANCHOR_PHRASE)
      setAnchors({
        // Fall back to the top-left of the paragraph if the phrase is not
        // found, so an edit to the copy degrades to a dull opening rather
        // than dropping the dragon at the scene origin.
        start: phrase
          ? { x: phrase.left - sceneRect.left + phrase.width / 2, y: phrase.top - sceneRect.top + phrase.height / 2 }
          : { x: textRect.x, y: textRect.y },
        text: textRect,
        stats: statsRect,
        sceneWidth: sceneRect.width,
      })
    }
    measure()

    let timeout: ReturnType<typeof setTimeout>
    const observer = new ResizeObserver(() => {
      clearTimeout(timeout)
      timeout = setTimeout(measure, 150)
    })
    observer.observe(scene)
    return () => {
      clearTimeout(timeout)
      observer.disconnect()
    }
  }, [burnTargetRef, reduceMotion, text])

  // Memoised because useDragonFlight takes it as an effect dependency — a new
  // array each render would restart the flight every render.
  const waypoints = useMemo(() => (anchors ? buildWaypoints(anchors) : []), [anchors])
  const flight = useDragonFlight(active && !reduceMotion, waypoints)

  const showDecorative = flight.phase !== 'idle' && !reduceMotion
  const burning = flight.phase === 'strafe'
  const stats = anchors?.stats ?? EMPTY_RECT

  // The character layer positions glyphs relative to the paragraph box, but
  // the flight runs in scene coordinates — shift it back before handing it over.
  const textOrigin = anchors?.text ?? EMPTY_RECT
  const localX = useTransform(flight.x, (value) => value - textOrigin.x)
  const localY = useTransform(flight.y, (value) => value - textOrigin.y)

  // Scorch is revealed from the right edge of the row to wherever the dragon
  // currently is, so the burn trails the fire instead of appearing all at once.
  const scorchClip = useTransform(flight.x, (value) =>
    `inset(0px 0px 0px ${Math.max(0, Math.min(stats.width, value - stats.x))}px)`,
  )

  return (
    <motion.div
      ref={sceneRef}
      // staggerContainer is re-declared here on purpose: Section staggers its
      // direct children, and this wrapper would otherwise collapse the
      // paragraph and the stats row into a single step.
      variants={staggerContainer}
      className="relative"
      style={{ cursor: showDecorative ? 'none' : 'auto' }}
    >
      <motion.div ref={textRef} variants={fadeUp} className="max-w-2xl mb-16">
        <DragonCursorText
          text={text}
          originX={localX}
          originY={localY}
          showDecorative={showDecorative}
        />
      </motion.div>

      {children}

      {!reduceMotion && anchors && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{ opacity: showDecorative ? 1 : 0, transition: 'opacity 0.2s' }}
        >
          {burning && (
            <motion.span
              className="absolute"
              style={{
                left: stats.x - 12,
                top: stats.y - 10,
                width: stats.width + 24,
                height: stats.height + 20,
                clipPath: scorchClip,
                // Warm brown rather than black: it has to darken a light
                // background and still read against a dark one.
                // The gradient must fade out WELL INSIDE the box — sized past
                // 100% it gets clipped by the box edge and the burn reads as a
                // rectangle. The shape comes from the gradient, not a radius.
                background:
                  'radial-gradient(72% 58% at 50% 50%, oklch(34% 0.1 45 / 0.7), oklch(40% 0.09 45 / 0.32) 55%, transparent 100%)',
                filter: `url(#${SCORCH_FILTER})`,
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25 }}
            />
          )}

          <DragonFilters />
          <DragonCursor
            x={flight.x}
            y={flight.y}
            angle={flight.angle}
            visible={showDecorative}
            burning={burning}
          />
        </div>
      )}
    </motion.div>
  )
}

/** Client rect of `phrase` inside `paragraph`, or null if it is not there. */
function measurePhrase(paragraph: HTMLElement, phrase: string): DOMRect | null {
  const node = paragraph.firstChild
  if (!node || node.nodeType !== Node.TEXT_NODE) return null
  const index = (node.textContent ?? '').indexOf(phrase)
  if (index < 0) return null
  const range = document.createRange()
  range.setStart(node, index)
  range.setEnd(node, index + phrase.length)
  return range.getBoundingClientRect()
}
