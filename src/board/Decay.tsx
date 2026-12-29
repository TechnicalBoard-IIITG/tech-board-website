'use client'

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Arrival, WireNode } from '../clubs/Arrival'
import { prefersStill } from '../clubs/still'
import type { Entry } from '../content'

const glyphs = {
  E: '11111100001000011110100001000011111', N: '10001110011010110011100011000110001',
  T: '11111001000010000100001000010000100', R: '11110100011000111110101001001010001',
  O: '01110100011000110001100011000101110', P: '11110100011000111110100001000010000',
  Y: '10001100010101000100001000010000100',
}
const word = 'ENTROPY'
const settled = [0, 0, 0, 4, 9, 14, 21]

// A fixed seed gives the server and the browser the same drawing.
let seed = 7
const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }

// Every letter is a crowd of small squares. Each knows its home and where it drifts.
const letters = [...word].map((char, k) => [...glyphs[char as keyof typeof glyphs]].flatMap((dot, i) =>
  dot === '0' ? [] : Array.from({ length: 12 }, (_, n) => ({
    x: 116 + (k * 6 + (i % 5)) * 30 + (n % 3) * 10,
    y: 155.5 + Math.floor(i / 5) * 44 + Math.floor(n / 3) * 11,
    toX: random() * 1440, toY: random() * 600, turn: random() * 6 - 3, delay: random(),
  }))))

function square(x: number, y: number, w: number, h: number, angle: number) {
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const point = (a: number, b: number) => (x + a * cos - b * sin).toFixed(1) + ' ' + (y + a * sin + b * cos).toFixed(1)
  return `M${point(-w, -h)}L${point(w, -h)}L${point(w, h)}L${point(-w, h)}z`
}

function dust(levels: number[]) {
  return letters.map((bits, k) => bits.map(({ x, y, toX, toY, turn, delay }) => {
    const time = Math.max(0, Math.min(1, levels[k] / 100 * 1.5 - delay * 0.5))
    const eased = time * time * (3 - 2 * time)
    return square(x + (toX - x) * eased, y + (toY - y) * eased, 5.1, 5.6, turn * eased)
  }).join('')).join('')
}

let cloth = ''
for (let column = 0; column < 145; column++) for (let row = 0; row < 12; row++) {
  const y = Math.abs(row - 5.5)
  const m = Math.abs((column % 22) - 10.5) * 0.5 + y
  if (!(y > 5 || m < 1.4 || (m > 2.6 && m < 4) || (m > 5.4 && m < 6.6))) continue
  const loose = (Math.max(0, column / 145 - 0.28) / 0.72) ** 2
  cloth += square(column * 10 + 5 + (random() - 0.5) * 160 * loose, row * 10 + 5 + (random() - 0.5) * 150 * loose, 4.6, 4.6, (random() - 0.5) * 6 * loose)
}

function mood(level: number) {
  if (level === 0) return 'perfect order'
  if (level < 30) return 'mostly under control'
  if (level < 60) return 'festival conditions'
  return level < 95 ? 'losing the plot' : 'heat death'
}

const Levels = createContext<{ levels: number[], put: (levels: number[]) => void, glide: (levels: number[]) => void } | null>(null)
const useLevels = () => useContext(Levels)!

export function Decay({ children }: { children: ReactNode }) {
  const [levels, setLevels] = useState(() => Array<number>(7).fill(0))
  const latest = useRef(levels)
  const frame = useRef(0)
  const opening = useRef<ReturnType<typeof setTimeout>>(undefined)

  // Whatever a visitor does replaces the opening drift or any glide under way.
  function stop() {
    clearTimeout(opening.current)
    cancelAnimationFrame(frame.current)
  }
  function show(next: number[]) {
    latest.current = next
    setLevels(next)
  }
  function put(next: number[]) {
    stop()
    show(next)
  }
  function glide(to: number[]) {
    stop()
    if (prefersStill()) return show(to)
    const from = latest.current
    const began = performance.now()
    const tick = (now: number) => {
      const time = Math.min(1, Math.max(0, now - began) / 1100)
      show(from.map((level, i) => Math.round(level + (to[i] - level) * time)))
      if (time < 1) frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }

  // The word arrives whole and starts to go as soon as someone looks.
  useEffect(() => {
    opening.current = setTimeout(() => glide(settled), prefersStill() ? 0 : 900)
    return stop
  }, [])

  return <Levels value={{ levels, put, glide }}>{children}</Levels>
}

export function Word({ about }: { about: string }) {
  const { levels, put, glide } = useLevels()
  const average = Math.round(levels.reduce((sum, level) => sum + level, 0) / 7)
  const all = (level: number) => Array<number>(7).fill(level)
  return <section className="hero" aria-label="Entropy">
    <div className="wires">
      <svg viewBox="0 0 1440 120" aria-hidden="true">
        <g><path d="M-20 26Q560 130 1180 46Q1330 84 1460 30" /><path d="M-20 44Q560 150 1180 46" /><path d="M-20 74Q560 170 1190 72Q1330 104 1460 58" /></g>
        <path className="pulse" d="M332 71Q700 111 1180 46" pathLength="100" />
        <path className="post" d="M1176 20h10l3 90h-16zM1130 42h102v6h-102zM1144 70h74v5h-74z" />
      </svg>
      <Arrival />
      <WireNode x="55.56%" y="95.33%" />
      <WireNode x="92.36%" y="50.58%" />
    </div>
    <h1 aria-label="Entropy"><svg viewBox="0 100 1440 400" aria-hidden="true"><path d={dust(levels)} /></svg></h1>
    <div className="controls">
      <p>{about}</p>
      <div>
        <label htmlFor="decay"><span>--decay</span><output htmlFor="decay">{average}%, {mood(average)}</output></label>
        <input id="decay" type="range" min="0" max="100" value={average} onChange={event => put(all(Number(event.target.value)))} />
        <div className="actions">
          <button className="button" type="button" onClick={() => glide(all(100))}>let it all go</button>
          <button className="button hollow" type="button" onClick={() => glide(all(0))}>restore order</button>
        </div>
      </div>
    </div>
    <svg className="cloth" viewBox="0 0 1440 120" preserveAspectRatio="xMinYMid slice" role="img" aria-label="A gamosa border that falls apart from left to right"><path d={cloth} /></svg>
  </section>
}

export function Faders({ activities }: { activities: Entry[] }) {
  const { levels, put } = useLevels()
  return <div className="faders" data-stagger="40">
    {activities.map(({ name, about }, i) => <div key={i}>
      <span className="letter" aria-hidden="true" data-loose={levels[i] > 60 || undefined}>{word[i]}</span>
      <input type="range" min="0" max="100" value={levels[i]} aria-label={name + ' fader'}
        onChange={event => put(levels.with(i, Number(event.target.value)))} />
      <span className="level" aria-hidden="true">{levels[i]}</span>
      <h3>{name}</h3>
      <p>{about}</p>
    </div>)}
  </div>
}
