import { useEffect, useRef, useState } from 'react'
import dragon from '../../assets/dragon.png'

/**
 * The dragon's body, undulating.
 *
 * The sprite is cut into vertical strips and each strip is redrawn at its own
 * vertical offset along a travelling sine, which is how 2D games have always
 * animated serpents. Every strip moves *rigidly*, so no detail is ever
 * deformed — this is the whole reason it beats the SVG displacement filter it
 * replaced, which shredded the horns, wingtips and tail spikes by pushing
 * neighbouring pixels in different directions.
 *
 * Strips are drawn half a pixel wider than their slot: at fractional widths,
 * abutting edges otherwise leave hairline gaps that read as tears in the body.
 */

const STRIPS = 28
/** Peak vertical travel of a strip, in CSS pixels. */
const AMPLITUDE = 5
/** How many full waves sit along the body at once. */
const WAVELENGTHS = 1.4
const SPEED = 2.6
/** The head barely moves, the tail whips — a serpent swims from the back. */
const HEAD_SHARE = 0.25

interface DragonBodyProps {
  width: number
  height: number
  /** Only run the loop while the dragon is on screen. */
  active: boolean
}

export function DragonBody({ width, height, active }: DragonBodyProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [image, setImage] = useState<HTMLImageElement | null>(null)

  useEffect(() => {
    const img = new Image()
    let cancelled = false
    // `load`, not `decode()`: decode() resolves on paint-readiness, which a
    // background or throttled tab can defer indefinitely — and it is not
    // needed here, because drawImage decodes on demand anyway. Waiting on it
    // meant the canvas stayed blank and the dragon never appeared at all.
    const ready = () => {
      if (!cancelled) setImage(img)
    }
    img.addEventListener('load', ready)
    img.src = dragon
    // A cached image can complete before the listener is attached.
    if (img.complete && img.naturalWidth > 0) ready()
    return () => {
      cancelled = true
      img.removeEventListener('load', ready)
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !image || !active) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Cap the backing store at 2x — beyond that costs fill rate for detail
    // nobody can see on a 96px sprite.
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const boxHeight = height + AMPLITUDE * 2
    canvas.width = Math.ceil(width * dpr)
    canvas.height = Math.ceil(boxHeight * dpr)
    canvas.style.width = `${width}px`
    canvas.style.height = `${boxHeight}px`
    ctx.scale(dpr, dpr)

    const sliceWidth = image.naturalWidth / STRIPS
    const slotWidth = width / STRIPS
    let raf = 0
    const started = performance.now()

    const drawFrame = (t: number) => {
      ctx.clearRect(0, 0, width, boxHeight)
      for (let i = 0; i < STRIPS; i++) {
        const along = i / (STRIPS - 1)
        const phase = along * Math.PI * 2 * WAVELENGTHS - t * SPEED
        // along = 0 is the tail (left of the sprite), 1 is the head.
        const reach = HEAD_SHARE + (1 - HEAD_SHARE) * (1 - along)
        const dy = Math.sin(phase) * AMPLITUDE * reach
        ctx.drawImage(
          image,
          i * sliceWidth,
          0,
          sliceWidth,
          image.naturalHeight,
          i * slotWidth,
          AMPLITUDE + dy,
          slotWidth + 0.5,
          height,
        )
      }
    }

    const loop = (now: number) => {
      drawFrame((now - started) / 1000)
      raf = requestAnimationFrame(loop)
    }

    // Draw frame zero synchronously. Waiting for the first animation frame
    // would leave the canvas blank — and therefore the dragon invisible — for
    // that frame, and indefinitely anywhere rAF is throttled.
    drawFrame(0)
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [image, width, height, active])

  return (
    // The wrapper keeps the layout box exactly the art's size, so the mouth
    // anchor and the centring maths in DragonCursor stay valid — the canvas
    // overhangs it by the wave amplitude at both top and bottom.
    <div style={{ position: 'relative', width, height }}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        // The art is solid black ink, which vanishes on the dark background.
        className="block dark:invert"
        style={{ position: 'absolute', left: 0, top: -AMPLITUDE }}
      />
    </div>
  )
}
