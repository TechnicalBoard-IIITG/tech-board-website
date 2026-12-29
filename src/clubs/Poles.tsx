import type { ReactNode } from 'react'

export const armHeight = 29
export const wireDip = 54

// Masts joined by three wires, drawn 1000 units wide and stretched to fit.
// Children sit above the wires and behind the masts. Give each drawing its own id.
export function Poles({ id, first, spacing, count, height, className, children }: {
  id: string, first: number, spacing: number, count: number, height: number, className?: string, children?: ReactNode
}) {
  return <g className={className}>
    <defs>
      <g id={id}>
        <path d={`M0 0 V${height}`} strokeWidth="5" vectorEffect="non-scaling-stroke" />
        <path d="M-16 29 H16 M-12 68 H12" strokeWidth="3" vectorEffect="non-scaling-stroke" />
      </g>
    </defs>
    {/* Start and end at offscreen masts so the wires reach both edges. */}
    {[[armHeight, wireDip], [armHeight, 76], [68, 72]].map(([y, dip]) =>
      <path key={dip} d={`M${first - spacing} ${y} ${`q${spacing / 2} ${dip} ${spacing} 0 `.repeat(count + 1)}`}
        vectorEffect="non-scaling-stroke" />
    )}
    {children}
    {Array.from({ length: count }, (_, i) => <use key={i} href={'#' + id} x={first + i * spacing} />)}
  </g>
}
