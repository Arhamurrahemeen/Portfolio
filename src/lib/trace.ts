// Plain pub/sub, no React — mirrors audio.ts's module style. Nav's existing
// active-section effect is the one publisher; LiveTrace is the one
// subscriber. x is a 0..1 fraction of the trace's width, not a pixel
// coordinate, so it stays correct across resizes and doesn't require the
// publisher to know the canvas's dimensions.
type Listener = (x: number) => void

const listeners = new Set<Listener>()

export function pulseTrace(x: number): void {
  for (const listener of listeners) listener(x)
}

export function onTracePulse(listener: Listener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
