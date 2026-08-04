import { motion } from 'framer-motion'
import { DURATION, EASE, SPRING_SNAPPY } from '../../lib/motion'

interface GraphNode {
  x: number
  y: number
  accent?: boolean
}

interface GraphEdge {
  from: number
  to: number
}

const NODES: GraphNode[] = [
  { x: 60, y: 50 },
  { x: 140, y: 40 },
  { x: 90, y: 120 },
  { x: 70, y: 160 },
  { x: 160, y: 150 },
  { x: 180, y: 90, accent: true },
]

const EDGES: GraphEdge[] = [
  { from: 0, to: 1 },
  { from: 0, to: 2 },
  { from: 1, to: 5 },
  { from: 2, to: 5 },
  { from: 2, to: 3 },
  { from: 5, to: 4 },
  { from: 3, to: 4 },
]

// Edges draw in first (staggered by EDGE_STAGGER), then nodes pop in
// (staggered by NODE_STAGGER, starting NODE_START_OFFSET after the edge
// phase begins) — NODE_START_OFFSET is chosen so the last node (the accent
// node, last in NODES) lands after the edge phase's own tail has resolved:
// last edge finishes at ~(EDGES.length - 1) * EDGE_STAGGER + DURATION.base,
// last node starts at NODE_START_OFFSET + (NODES.length - 1) * NODE_STAGGER.
const EDGE_STAGGER = 0.08
const NODE_START_OFFSET = 0.5
const NODE_STAGGER = 0.12

interface NetworkGraphicProps {
  startDelay: number
  reduceMotion: boolean
}

export function NetworkGraphic({ startDelay, reduceMotion }: NetworkGraphicProps) {
  return (
    <svg viewBox="0 0 240 200" className="w-full h-auto" aria-hidden="true">
      {EDGES.map((edge, i) => {
        const from = NODES[edge.from]
        const to = NODES[edge.to]
        return (
          <motion.path
            key={`edge-${i}`}
            d={`M ${from.x},${from.y} L ${to.x},${to.y}`}
            fill="none"
            stroke="var(--color-border)"
            strokeWidth={1.5}
            initial={{ pathLength: reduceMotion ? 1 : 0 }}
            animate={{ pathLength: 1 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: DURATION.base, ease: EASE, delay: startDelay + i * EDGE_STAGGER }
            }
          />
        )
      })}
      {NODES.map((node, i) => (
        <motion.circle
          key={`node-${i}`}
          cx={node.x}
          cy={node.y}
          r={node.accent ? 7 : 4}
          fill={node.accent ? 'var(--color-accent-500)' : 'var(--color-fg-muted)'}
          initial={reduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { ...SPRING_SNAPPY, delay: startDelay + NODE_START_OFFSET + i * NODE_STAGGER }
          }
          style={{ transformOrigin: `${node.x}px ${node.y}px` }}
        />
      ))}
    </svg>
  )
}
