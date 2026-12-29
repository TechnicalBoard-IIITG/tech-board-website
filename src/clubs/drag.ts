type Pointer = { clientX: number, clientY: number }

// Where a pointer is, in the units of an SVG drawing.
export const pointIn = (svg: SVGSVGElement, { clientX, clientY }: Pointer) =>
  new DOMPoint(clientX, clientY).matrixTransform(svg.getScreenCTM()!.inverse())
