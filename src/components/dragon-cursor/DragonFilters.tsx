export const FLAME_FILTER = 'dragon-flame'
export const SCORCH_FILTER = 'dragon-scorch'

/**
 * SVG filter definitions for the dragon. Rendered once per scene.
 *
 * Both are fractal noise fed through a displacement map: a fast, tight churn
 * that gives the flame its ragged edge, and a static one that breaks the
 * scorch out of being an obvious ellipse.
 *
 * The body is NOT filtered — displacement warps individual pixels, which ate
 * the silhouette's thin horns and tail spikes. It is strip-warped on a canvas
 * instead; see DragonBody.
 *
 * SMIL (<animate>) rather than JS: the flame churns continuously and
 * independently of the flight timeline, and keeping it declarative means the
 * filter is not re-created on every React render.
 */
export function DragonFilters() {
  return (
    <svg width="0" height="0" aria-hidden="true" className="absolute pointer-events-none">
      <defs>
        <filter id={FLAME_FILTER} x="-30%" y="-60%" width="160%" height="220%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.045 0.11"
            numOctaves="3"
            seed="7"
            result="flameNoise"
          >
            <animate
              attributeName="baseFrequency"
              dur="0.9s"
              values="0.045 0.11; 0.062 0.15; 0.045 0.11"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feOffset in="flameNoise" dx="0" dy="0" result="flameNoiseMoving">
            <animate
              attributeName="dx"
              from="0"
              to="-60"
              dur="0.5s"
              repeatCount="indefinite"
            />
          </feOffset>
          <feDisplacementMap
            in="SourceGraphic"
            in2="flameNoiseMoving"
            scale="22"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        {/* Static — a burn mark does not churn once it is laid down. This
            exists purely to break up the ellipse into something that reads as
            charring rather than a translucent rounded panel. */}
        <filter id={SCORCH_FILTER} x="-20%" y="-40%" width="140%" height="180%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.03 0.07"
            numOctaves="4"
            seed="11"
            result="scorchNoise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="scorchNoise"
            scale="14"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  )
}
