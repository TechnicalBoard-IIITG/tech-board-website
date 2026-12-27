export const width = 1440
export const height = 820
type Point = [number, number]

// Each feature is one smooth bump: centre, spread along its axes, height, tilt.
const features = [
  [1090, 560, 175, 135, -1.15, 0.2], [495, 235, 115, 90, -0.62, -0.2], [800, 175, 230, 62, 0.72, 0.42],
  [1290, 215, 110, 95, 0.62, 0], [660, 690, 190, 95, 0.42, -0.15], [240, 170, 120, 100, 0.34, 0.3],
  [1390, 720, 130, 130, 0.45, 0], [1010, 330, 90, 60, 0.22, 0],
].map(([x, y, a, b, h, tilt]) => ({ x, y, a, b, h, c: Math.cos(tilt), s: Math.sin(tilt) }))

function field(x: number, y: number) {
  let v = 0
  let gx = 0
  let gy = 0
  for (const f of features) {
    const dx = x - f.x
    const dy = y - f.y
    const u = (dx * f.c + dy * f.s) / f.a
    const w = (-dx * f.s + dy * f.c) / f.b
    const e = f.h * Math.exp(-(u * u + w * w) / 2)
    v += e
    gx -= e * ((u / f.a) * f.c - (w / f.b) * f.s)
    gy -= e * ((u / f.a) * f.s + (w / f.b) * f.c)
  }
  return { v, gx, gy }
}

export const loss = (x: number, y: number) => field(x, y).v + 1.2

// Marching squares. Runs once at build time, so the page ships finished paths.
export function contourMap() {
  const step = 10
  const columns = width / step + 2
  const rows = height / step + 2
  const grid: number[] = []
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= columns; i++) grid.push(field((i - 1) * step, (j - 1) * step).v)
  const at = (i: number, j: number) => grid[j * (columns + 1) + i]

  function line(level: number) {
    const next = new Map<string, string>()
    const points = new Map<string, string>()
    function edge(i: number, j: number, horizontal: boolean) {
      const key = `${i},${j}${horizontal ? 'h' : 'v'}`
      if (!points.has(key)) {
        const a = at(i, j)
        const b = horizontal ? at(i + 1, j) : at(i, j + 1)
        const t = (level - a) / (b - a)
        points.set(key, ((i - 1 + (horizontal ? t : 0)) * step).toFixed(1) + ' ' + ((j - 1 + (horizontal ? 0 : t)) * step).toFixed(1))
      }
      return key
    }
    // Sides of each cell joined by a segment: top, right, bottom, left. The high
    // side always stays on the same hand, so segments chain head to tail.
    const joins: Record<number, string[]> = {
      1: ['LT'], 2: ['TR'], 3: ['LR'], 4: ['RB'], 5: ['LT', 'RB'], 6: ['TB'], 7: ['LB'],
      8: ['BL'], 9: ['BT'], 10: ['TR', 'BL'], 11: ['BR'], 12: ['RL'], 13: ['RT'], 14: ['TL'],
    }
    for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++) {
      const high = (n: number, m: number) => at(n, m) > level
      const cell = +high(i, j) | +high(i + 1, j) << 1 | +high(i + 1, j + 1) << 2 | +high(i, j + 1) << 3
      const side = (name: string) => name === 'T' ? edge(i, j, true) : name === 'R' ? edge(i + 1, j, false)
        : name === 'B' ? edge(i, j + 1, true) : edge(i, j, false)
      for (const [from, to] of joins[cell] ?? []) next.set(side(from), side(to))
    }
    let d = ''
    function walk(start: string) {
      let key = start
      d += 'M' + points.get(key)
      while (next.has(key)) {
        const following = next.get(key)!
        next.delete(key)
        key = following
        d += key === start ? 'Z' : 'L' + points.get(key)
      }
    }
    const heads = new Set(next.values())
    for (const key of [...next.keys()]) if (!heads.has(key)) walk(key)
    for (const key of [...next.keys()]) if (next.has(key)) walk(key)
    return d
  }

  let minor = ''
  let major = ''
  for (let n = -16; n <= 14; n++) {
    const d = line(n * 0.07 + 0.003)
    if (n % 4 === 0) major += d
    else minor += d
  }
  return { minor, major, depths: [line(-0.277), line(-0.557), line(-0.837)] }
}

export function roll([x, y]: Point, rate: number) {
  const learningRate = 700 * 230 ** ((rate - 1) / 99)
  const points: Point[] = [[x, y]]
  let end: 'steps' | 'off' | 'still' = 'steps'
  for (let i = 0; i < 160; i++) {
    const { gx, gy } = field(x, y)
    x -= learningRate * gx
    y -= learningRate * gy
    points.push([x, y])
    if (x < 0 || x > width || y < 0 || y > height) { end = 'off'; break }
    if (Math.hypot(learningRate * gx, learningRate * gy) < 0.35) { end = 'still'; break }
  }
  return { points, end }
}

export type Run = ReturnType<typeof roll>

export function verdict({ points, end }: Run) {
  const n = points.length - 1
  const steps = n + (n === 1 ? ' step' : ' steps')
  if (end === 'off') return `Rolled off the map after ${steps}. Nothing pulled it back. Try another spot or a smaller learning rate.`
  const [x, y] = points[n]
  const reached = loss(x, y).toFixed(2)
  const { gx, gy } = field(x, y)
  const settled = end === 'still' || Math.hypot(gx, gy) < 0.0006
  if (settled && Math.hypot(1090 - x, 560 - y) < 60) return `Settled in the Global Minimum after ${steps}, loss ${reached}. As low as this map goes.`
  if (settled && Math.hypot(495 - x, 235 - y) < 60) return `Settled in the Local Minimum after ${steps}, loss ${reached}. Comfortable, but not the best it could do.`
  if (settled) return `Stuck after ${steps}, loss ${reached}. The ground is so flat here that the marble barely moves.`
  const [px, py] = points[n - 1]
  return `Still moving after ${steps}, loss ${reached}. ` + (Math.hypot(x - px, y - py) > 40
    ? 'It keeps jumping over the bottom. Turn the rate down.' : 'The steps are tiny. Turn the rate up.')
}
