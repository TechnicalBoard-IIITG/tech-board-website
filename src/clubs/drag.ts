type Pointer = { clientX: number, clientY: number }

// Where a pointer is, in the units of an SVG drawing.
export const pointIn = (svg: SVGSVGElement, { clientX, clientY }: Pointer) =>
  new DOMPoint(clientX, clientY).matrixTransform(svg.getScreenCTM()!.inverse())

// Keeps a finger on a part from scrolling the page. Browsers ignore touch-action
// inside an SVG, and React's own touch listeners cannot stop a scroll.
export function holdStill(part: SVGGElement) {
  const stop = (event: Event) => event.preventDefault()
  part.addEventListener('touchmove', stop, { passive: false })
  return () => part.removeEventListener('touchmove', stop)
}
