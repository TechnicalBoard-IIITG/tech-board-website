'use client'

import { useEffect, useRef, useState } from 'react'
import { Arrival } from './Arrival'
import { prefersStill } from './still'

// 21 columns by 7 rows is 147 sockets: 146 members and one left for the visitor.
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
const lines = [
  { name: 'The shell', mid: '#57caff', soft: '#e2effd', x: 808, title: 'From Boot to Shell', when: 'October 2026', about: 'Our most recent event, on getting comfortable with the shell.' },
  { name: 'The cloud', mid: '#ff9b91', soft: '#fde7e4', x: 947, title: 'Google Cloud Quiz and Skill Showdown', when: 'May 2026', about: 'A quiz and a skills contest on Google Cloud.' },
  { name: 'A hackathon', mid: '#ffd427', soft: '#fff3cf', x: 1086, title: 'TechSprint Hackathon: Final Pitching Showdown', when: 'January 2026', about: 'The last round of TechSprint, where teams pitched what they had built.' },
  { name: 'GitHub', mid: '#5cdb6d', soft: '#dff5e3', x: 1225, title: 'Mastering GitHub Basics', when: 'January 2026', about: 'A hands-on workshop for beginners.' },
].map((line, i) => ({ ...line, color: colors[i] }))

const cables = [
  ['M-10 54Q160 162 340 112', 340], ['M-10 30Q190 150 420 112', 420], ['M-10 8Q220 140 500 112', 500],
  ['M1450 14Q1220 140 940 112', 940], ['M1450 40Q1260 156 1020 112', 1020], ['M1450 66Q1290 164 1100 112', 1100],
] as const

export function Switchboard() {
  const [selected, setSelected] = useState(0)
  const [live, setLive] = useState(true)
  const [end, setEnd] = useState({ x: lines[0].x, y })
  const frame = useRef(0)
  const plugAt = useRef(end)
  const line = lines[selected]

  function connect(index: number, delay = 0) {
    cancelAnimationFrame(frame.current)
    const from = plugAt.current
    const to = { x: lines[index].x, y }
    const move = (point: typeof to) => {
      plugAt.current = point
      setEnd(point)
    }
    setSelected(index)
    if (prefersStill()) {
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
      <svg viewBox="0 0 1440 800" role="img" aria-label={`A telephone switchboard with 146 member sockets. Your cord is plugged into ${line.name}.`}>
        <g stroke="#1f1f1f" strokeWidth="2.4" fill="none">{cables.map(([d]) => <path key={d} d={d} />)}</g>
        {/* Beyond the drawing, poles carry the same wires on to the edges of wide windows. */}
        <g stroke="#1f1f1f" strokeWidth="2.4" fill="none">
          {[8, 30, 54].map(y => <path key={y} d={`M-1500 ${y}Q-1100 ${y + 90} -760 ${y}Q-380 ${y + 90} -10 ${y}`} />)}
          {[14, 40, 66].map(y => <path key={y} d={`M2940 ${y}Q2560 ${y + 90} 2200 ${y}Q1820 ${y + 90} 1450 ${y}`} />)}
        </g>
        <path d="M-16 -14h12V770h-12zM-40 4h60v7h-60zM1444 -14h12V770h-12zM1420 10h60v7h-60z" fill="#1f1f1f" />
        {cables.map(([d]) => <path key={d} className="pulse" d={d} pathLength="100" />)}
        <g stroke="#1f1f1f" strokeWidth="4">{cables.map(([, x], i) =>
          <rect key={x} className="jack" x={x - 14} y="98" width="28" height="60" rx="14" fill={colors[i % 4]} />)}</g>
        <g className="cabinet" stroke="#1f1f1f" strokeWidth="5">
          <rect x="98" y="138" width="1244" height="560" rx="56" fill={line.soft} />
          <rect x="48" y="646" width="1344" height="124" rx="62" fill={line.mid} />
          <rect x="138" y="180" width="574" height="428" rx="32" fill="#fff" /><rect x="734" y="180" width="568" height="428" rx="32" fill="#fff" />
        </g>
        <text x="426" y="236" textAnchor="middle" fontSize="27" fontWeight="700">146 members on the line</text>
        {rims.map((d, i) => <path key={i} className="members" d={d} fill={colors[i]} />)}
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
        <g stroke="#1f1f1f" strokeWidth="5">{[[120, 190], [236, 258], [1112, 1182], [1228, 1250]].map(([x, knob], i) => <g key={x}>
          <rect x={x} y="686" width="92" height="44" rx="22" fill="#fff" /><circle cx={knob} cy="708" r="22" fill={colors[i]} />
        </g>)}</g>
        <g className="cord" fill="none" strokeLinecap="round">
          <path d={cord} stroke="#1f1f1f" strokeWidth="20" /><path d={cord} stroke="#fff" strokeWidth="13" />
          <path className={live ? 'talking' : ''} d={cord} stroke={line.color} strokeWidth="13" strokeDasharray="10 8" strokeLinecap="butt" />
        </g>
        <g stroke="#1f1f1f" strokeWidth="4">
          <circle cx={me.x} cy={me.y} r="13" fill={line.color} /><circle cx={end.x} cy={end.y} r="26" fill="#fff" /><circle cx={end.x} cy={end.y} r="10" fill="#1f1f1f" />
        </g>
        <path d={`M${me.x - 32} ${me.y - 64}h64v34h-22l-10 10l-10-10h-22z`} fill="#fff" stroke="#1f1f1f" strokeWidth="3" strokeLinejoin="round" />
        <text x={me.x} y={me.y - 40} textAnchor="middle" fontSize="22" fontWeight="700">You</text>
      </svg>
      <Arrival />
    </div>
    <div className="call pair" style={{ background: line.soft }}>
      <div>
        <h2>Where shall we connect you?</h2>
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
