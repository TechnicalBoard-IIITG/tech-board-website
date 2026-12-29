import type { CSSProperties } from 'react'

// The diamond that lands when a visitor arrives. Coordinates are set per page.
export function Arrival() {
  return <span className="node arrival" aria-hidden="true" />
}

// A diamond at rest on a wire. Coordinates are relative to the drawing around it.
export function WireNode({ x, y, className = '' }: { x: string, y: string, className?: string }) {
  return <span className={`node on-wire ${className}`} style={{ '--x': x, '--y': y } as CSSProperties} aria-hidden="true" />
}
