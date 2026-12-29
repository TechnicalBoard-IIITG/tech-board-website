'use client'

import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Arrival, WireNode } from './Arrival'
import type { Content } from '../content'
import { holdStill, pointIn } from './drag'
import { prefersStill } from './still'

// 21 columns by 7 rows. One socket is left for the visitor.
const columns = 21
const rows = 7
const socket = (column: number, row: number) => ({ x: 166 + column * 26, y: 284 + row * 47 })
const mine = { column: 14, row: 4 }
const me = socket(mine.column, mine.row)
const dot = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0-${2 * r} 0`

const colors = ['#4285f4', '#ea4335', '#f9ab00', '#34a853']
const rims = ['', '', '', '']
let holes = ''
for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
  if (column === mine.column && row === mine.row) continue
  const { x, y } = socket(column, row)
  rims[(column + row) % 4] += dot(x, y, 10)
  holes += dot(x, y, 4)
}

const y = 384
// Colors and positions of the four sockets. Their events come from the content.
const sockets = [
  { mid: '#57caff', soft: '#e2effd', x: 808 }, { mid: '#ff9b91', soft: '#fde7e4', x: 947 },
  { mid: '#ffd427', soft: '#fff3cf', x: 1086 }, { mid: '#5cdb6d', soft: '#dff5e3', x: 1225 },
].map((socket, i) => ({ ...socket, color: colors[i] }))

const cables = [
  ['M-10 54Q160 162 340 112', 340], ['M-10 30Q190 150 420 112', 420], ['M-10 8Q220 140 500 112', 500],
  ['M1450 14Q1220 140 940 112', 940], ['M1450 40Q1260 156 1020 112', 1020], ['M1450 66Q1290 164 1100 112', 1100],
] as const

// Desk switches, left to right. One of the 16 settings brings the Google colors
// to the member sockets. Every other setting has a palette of its own.
const switches = [['Blue', 110], ['Red', 270], ['Yellow', 1040], ['Green', 1200]] as const
const winning = [true, true, false, true]
function palette(on: boolean[]) {
  const wrong = on.reduce((sum, state, i) => sum + (state === winning[i] ? 0 : 2 ** i), 0)
  return wrong ? colors.map((_, i) => `hsl(${(wrong * 112 + i * 24) % 360} 60% 42%)`) : colors
}

export function Switchboard({ members, lines: events }: Content['exchange']) {
  const lines = sockets.map((socket, i) => ({ ...socket, ...events[i] }))
  const [selected, setSelected] = useState(0)
  const [live, setLive] = useState(true)
  const [end, setEnd] = useState({ x: lines[0].x, y })
  const [on, setOn] = useState([true, false, true, false])
  const frame = useRef(0)
  const held = useRef(false)
  const plugAt = useRef(end)
  const line = lines[selected]

  function move(point: typeof end) {
    plugAt.current = point
    setEnd(point)
  }

  function connect(index: number, delay = 0, instant = prefersStill()) {
    cancelAnimationFrame(frame.current)
    const from = plugAt.current
    const to = { x: lines[index].x, y }
    setSelected(index)
    if (instant) {
      move(to)
      setLive(true)
      return
    }
    setLive(false)
    move(from)
    const began = performance.now() + delay
    function tick(now: number) {
      const time = Math.min(1, Math.max(0, (now - began) / 380))
      const eased = time * time * (3 - 2 * time)
      move({
        x: from.x + (to.x - from.x) * eased,
        y: from.y + (to.y - from.y) * eased + Math.sin(Math.PI * time) * 34,
      })
      if (time < 1) frame.current = requestAnimationFrame(tick)
      else setLive(true)
    }
    frame.current = requestAnimationFrame(tick)
  }

  function pull(event: PointerEvent<SVGGElement>) {
    if (!held.current) return
    const { x, y } = pointIn(event.currentTarget.ownerSVGElement!, event)
    cancelAnimationFrame(frame.current)
    setLive(false)
    move({ x, y })
  }

  function letGo(event: PointerEvent<SVGGElement>, dropped: boolean) {
    if (!held.current) return
    held.current = false
    const { x, y: height } = pointIn(event.currentTarget.ownerSVGElement!, event)
    const index = dropped ? lines.findIndex(line => Math.hypot(line.x - x, y - height) < 66) : -1
    if (index < 0) connect(selected)
    else connect(index, 0, true)
  }

  // The visitor's cord lifts off the desk once the overhead signals land.
  useEffect(() => {
    if (!prefersStill()) {
      plugAt.current = { x: me.x + 70, y: me.y + 170 }
      connect(0, 1500)
    }
    return () => cancelAnimationFrame(frame.current)
  }, [])

  const cord = `M${me.x} ${me.y}C${me.x + 40} ${me.y + 220} ${(end.x - 30).toFixed(1)} ${(end.y + 330).toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`

  return <section id="exchange" className="panel" aria-label="Exchange">
    <div className="board">
      <svg viewBox="0 0 1440 800" role="img" aria-label={`A telephone switchboard with ${members} member sockets. Your cord is plugged into ${line.name}.`}>
        <g stroke="#1f1f1f" strokeWidth="2.4" fill="none">{cables.map(([d]) => <path key={d} d={d} />)}</g>
        {/* Beyond the drawing, poles carry the same wires on to the edges of wide windows. */}
        <g stroke="#1f1f1f" strokeWidth="2.4" fill="none">
          {[8, 30, 54].map(y => <path key={y} d={`M-1500 ${y}Q-1100 ${y + 90} -760 ${y}Q-380 ${y + 90} -10 ${y}`} />)}
          {[14, 40, 66].map(y => <path key={y} d={`M2940 ${y}Q2560 ${y + 90} 2200 ${y}Q1820 ${y + 90} 1450 ${y}`} />)}
        </g>
        {cables.map(([d]) => <path key={d} className="pulse" d={d} pathLength="100" />)}
        <path d="M-16 -14h12V770h-12zM-40 4h60v7h-60zM1444 -14h12V770h-12zM1420 10h60v7h-60z" fill="#1f1f1f" />
        <g stroke="#1f1f1f" strokeWidth="4">{cables.map(([, x], i) =>
          <rect key={x} className="jack" x={x - 14} y="98" width="28" height="60" rx="14" fill={colors[i % 4]} />)}</g>
        <g className="cabinet" stroke="#1f1f1f" strokeWidth="5">
          <rect x="98" y="138" width="1244" height="560" rx="56" fill={line.soft} />
          <rect x="48" y="646" width="1344" height="124" rx="62" fill={line.mid} />
          <rect x="138" y="180" width="574" height="428" rx="32" fill="#fff" /><rect x="734" y="180" width="568" height="428" rx="32" fill="#fff" />
        </g>
        <text x="426" y="236" textAnchor="middle" fontSize="27" fontWeight="700">{members} members on the line</text>
        {rims.map((d, i) => <path key={i} className="members" d={d} fill={palette(on)[i]} />)}
        <path d={holes} fill="#fff" />
        <circle cx={me.x} cy={me.y} r="18" fill="#fff" stroke="#1f1f1f" strokeWidth="8" />
        {lines.map(({ name, x, color, soft }, i) => <g key={name} className="socket-line" onClick={() => connect(i)}>
          <rect x={x - 68} y={y - 160} width="136" height="212" fill="transparent" />
          <circle className="bulb" cx={x} cy={y - 146} r="12" fill={i === selected && live ? color : '#fff'} stroke="#1f1f1f" strokeWidth="4" />
          <circle className="rim" cx={x} cy={y} r="42" fill={color} stroke="#1f1f1f" strokeWidth="5" />
          <circle cx={x} cy={y} r="20" fill="#1f1f1f" />
          <rect x={x - 65} y={y - 114} width="130" height="38" rx="19" fill={soft} />
          <text x={x} y={y - 88} textAnchor="middle" fontSize="21" fontWeight="600">{name}</text>
        </g>)}
        <g className="cord" fill="none" strokeLinecap="round">
          <path d={cord} stroke="#1f1f1f" strokeWidth="20" /><path d={cord} stroke="#fff" strokeWidth="13" />
          <path className={live ? 'talking' : ''} d={cord} stroke={line.color} strokeWidth="13" strokeDasharray="10 8" strokeLinecap="butt" />
        </g>
        <circle cx={me.x} cy={me.y} r="13" fill={line.color} stroke="#1f1f1f" strokeWidth="4" />
        <g ref={holdStill} className="plug-end" stroke="#1f1f1f" strokeWidth="4" transform={`translate(${end.x} ${end.y})`}
          onPointerDown={event => {
            if (!event.isPrimary || event.button) return
            held.current = true
            event.currentTarget.setPointerCapture(event.pointerId)
          }}
          onPointerMove={pull} onPointerUp={event => letGo(event, true)} onPointerCancel={event => letGo(event, false)}>
          <circle r="62" fill="transparent" stroke="none" /><circle r="26" fill="#fff" /><circle r="10" fill="#1f1f1f" />
        </g>
        <path d={`M${me.x - 32} ${me.y - 64}h64v34h-22l-10 10l-10-10h-22z`} fill="#fff" stroke="#1f1f1f" strokeWidth="3" strokeLinejoin="round" />
        <text x={me.x} y={me.y - 40} textAnchor="middle" fontSize="22" fontWeight="700">You</text>
      </svg>
      <Arrival />
      <WireNode x="95.14%" y="6.57%" />
      <div className="switches" role="group" aria-label="Colors of the member sockets">
        {switches.map(([name, x], i) => <button key={name} type="button" role="switch" aria-label={name} aria-checked={on[i]}
          style={{ left: x / 14.4 + '%' }} onClick={() => setOn(on.with(i, !on[i]))}>
          <svg viewBox="0 0 130 64" stroke="#1f1f1f" strokeWidth="5" aria-hidden="true">
            <rect width="130" height="64" rx="32" fill="#fff" /><circle cy="32" r="32" fill={colors[i]} />
          </svg>
        </button>)}
      </div>
    </div>
    <div className="call pair" style={{ background: line.soft }}>
      <div>
        <h2>Where shall we connect you?</h2>
        <p>Drag the plug to a socket, or pick a line here.</p>
        <div className="lines" role="group" aria-label="Lines">
          {lines.map(({ name, mid }, i) => <button key={name} type="button" aria-pressed={i === selected}
            style={i === selected ? { background: mid, color: '#1f1f1f' } : undefined} onClick={() => connect(i)}>{name}</button>)}
        </div>
      </div>
      <div role="status"><div key={selected} className="answer">
        <strong>{line.title}</strong><b>{line.when}</b><p>{line.about}</p>
      </div></div>
    </div>
  </section>
}
