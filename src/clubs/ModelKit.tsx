'use client'

import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { holdStill, pointIn } from './drag'

// from: place on the frame. to: place on the robot. ghost: dashed target.
const parts = [
  { id: 'E', name: 'Legs', what: 'robotics', shape: 'legs', from: [425, 562], to: [800, 548], ghost: 'M708 470h184v142h-184z' },
  { id: 'D1', name: 'Left arm', what: 'robotics', shape: 'arm', from: [124, 396], to: [688, 330], ghost: 'M652 242h44v170h-44z' },
  { id: 'D2', name: 'Right arm', what: 'robotics', shape: 'arm', from: [208, 396], to: [912, 330], ghost: 'M904 242h44v170h-44z' },
  { id: 'B', name: 'Core', what: 'Internet of Things', shape: 'core', from: [425, 196], to: [800, 342], ghost: 'M728 274h144l-6 140h-132z' },
  { id: 'C', name: 'Chain belt', what: 'blockchain', shape: 'chain', from: [425, 376], to: [800, 446], ghost: 'M708 430h184v30h-184z' },
  { id: 'A', name: 'Head', what: 'whoever joins next', shape: 'head', from: [165, 178], to: [800, 210], ghost: 'M722 122h156v110h-156z' },
  { id: 'F', name: 'Gamosa', what: 'keeps it local', shape: 'scarf', from: [165, 598], to: [800, 288], ghost: 'M734 242Q800 270 866 242L872 268Q800 302 728 268z' },
]
// How far from its place a part may be dropped, in drawing units.
const reach = 80
const place = ([x, y]: number[]) => `translate(${x}px, ${y}px)`

export function PartShapes() {
  const paper = '#f1f0ea'
  const ink = '#16285a'
  return <svg style={{ position: 'absolute' }} width="0" height="0" aria-hidden="true"><defs>
    <g id="p-head" stroke={ink} strokeWidth="4" strokeLinejoin="round" fill="currentColor"><path d="M34 -50V-86" fill="none" /><circle cx="34" cy="-92" r="8" /><rect x="-94" y="-22" width="18" height="44" rx="6" /><rect x="76" y="-22" width="18" height="44" rx="6" /><path d="M-78 -30Q-78 -54 -54 -54H54Q78 -54 78 -30V30Q78 52 56 52H-56Q-78 52 -78 30z" /><rect x="-58" y="-26" width="116" height="48" rx="24" fill={ink} /></g>
    <g id="p-core" stroke={ink} strokeWidth="4" strokeLinejoin="round" fill="currentColor"><rect x="-24" y="-98" width="48" height="24" /><path d="M-92 -62Q-92 -80 -74 -80H74Q92 -80 92 -62L80 78H-80z" /><circle r="40" cy="4" fill={paper} /><circle r="7" cy="18" fill={ink} /><path d="M-14 6Q0 -8 14 6M-25 -5Q0 -28 25 -5" fill="none" strokeWidth="5" strokeLinecap="round" /><path d="M-76 -60h20M56 -60h20" strokeLinecap="round" /></g>
    <g id="p-chain" stroke={ink} strokeWidth="4" fill="currentColor"><rect x="-92" y="-17" width="50" height="34" rx="17" /><rect x="-80" y="-6" width="26" height="12" rx="6" fill={paper} /><rect x="-25" y="-17" width="50" height="34" rx="17" /><rect x="-13" y="-6" width="26" height="12" rx="6" fill={paper} /><rect x="42" y="-17" width="50" height="34" rx="17" /><rect x="54" y="-6" width="26" height="12" rx="6" fill={paper} /><rect x="-49" y="-6" width="32" height="12" rx="6" /><rect x="17" y="-6" width="32" height="12" rx="6" /></g>
    <g id="p-arm" stroke={ink} strokeWidth="4" strokeLinejoin="round" fill="currentColor"><circle cy="-62" r="26" /><circle cy="-62" r="8" fill={paper} /><rect x="-13" y="-38" width="26" height="42" /><path d="M-13 -24h26M-13 -10h26" /><rect x="-22" y="4" width="44" height="46" rx="8" /><path d="M-20 50Q-34 76 -12 92L-6 78Q-14 68 -4 56zM20 50Q34 76 12 92L6 78Q14 68 4 56z" /></g>
    <g id="p-legs" stroke={ink} strokeWidth="4" strokeLinejoin="round" fill="currentColor"><rect x="-74" y="-78" width="148" height="26" rx="8" /><rect x="-60" y="-52" width="34" height="64" /><rect x="26" y="-52" width="34" height="64" /><circle cx="-43" cy="-20" r="10" fill={paper} /><circle cx="43" cy="-20" r="10" fill={paper} /><rect x="-92" y="12" width="82" height="52" rx="26" /><rect x="10" y="12" width="82" height="52" rx="26" /><g fill={paper}><circle cx="-68" cy="38" r="11" /><circle cx="-34" cy="38" r="11" /><circle cx="34" cy="38" r="11" /><circle cx="68" cy="38" r="11" /></g></g>
    <g id="p-scarf" stroke={ink} strokeWidth="4" strokeLinejoin="round"><path d="M-66 -46Q0 -18 66 -46L72 -20Q0 14 -72 -20z" fill="#fff" /><path d="M-52 -8L-12 4L-18 70H-60z" fill="#fff" /><g stroke="none" fill="#c42a22"><path d="M-59 60h41v-6h-40zM-57 46h39l1 -5h-39z" /><path d="M-38 12l9 11l-9 11l-9 -11z" /><path d="M-58 -31l8 9l8 -6l-6 -9zM-30 -24l8 9l8 -7l-7 -8zM0 -22l8 8l8 -8l-8 -8zM30 -25l8 8l8 -9l-8 -7z" /></g></g>
  </defs></svg>
}

const frame = 'M40 46H560V704H40zM290 46V704M40 292H290M40 510H290M290 316H560M290 436H560'
const stubs = 'M165 46v30M165 292v-60M425 46v40M425 316v-30M124 292v30M124 510v-30M208 292v30M208 510v-30M425 316v30M425 436v-30M425 436v40M425 704v-44M165 510v30M165 704v-30'

export function ModelKit() {
  const [fitted, setFitted] = useState(['E', 'B'])
  // Where a dragged part is, until it is dropped.
  const [drag, setDrag] = useState<{ id: string, at: number[] }>()
  // The entrance must not replay over a part the visitor has moved.
  const [touched, setTouched] = useState(false)
  const held = useRef({ x: 0, y: 0, moved: true })
  const count = fitted.length
  const full = count === parts.length

  function toggle(id: string) {
    setFitted(now => now.includes(id) ? now.filter(part => part !== id) : [...now, id])
  }

  function grab(event: PointerEvent<SVGGElement>) {
    if (!event.isPrimary || event.button) return
    setTouched(true)
    held.current = { x: event.clientX, y: event.clientY, moved: false }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  // The part's own place, moved as far as the pointer has moved.
  function position(event: PointerEvent<SVGGElement>, [x, y]: number[]) {
    const svg = event.currentTarget.ownerSVGElement!
    const from = pointIn(svg, { clientX: held.current.x, clientY: held.current.y })
    const to = pointIn(svg, event)
    return [x + to.x - from.x, y + to.y - from.y]
  }

  function pull(event: PointerEvent<SVGGElement>, id: string, home: number[]) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
    held.current.moved ||= Math.hypot(event.clientX - held.current.x, event.clientY - held.current.y) > 5
    if (held.current.moved) setDrag({ id, at: position(event, home) })
  }

  function drop(event: PointerEvent<SVGGElement>, id: string, home: number[], away: number[]) {
    if (!drag) return
    const [x, y] = position(event, home)
    if (Math.hypot(x - away[0], y - away[1]) < reach) toggle(id)
    setDrag(undefined)
  }

  return <div className="pair">
    <svg className={`kit${full ? ' awake' : ''}${touched ? ' touched' : ''}`} viewBox="0 0 1040 740" role="img"
      aria-label={`A model kit frame with seven robot parts. ${count} are on the robot.`}>
      <g fill="none" strokeLinejoin="round" strokeLinecap="round">
        <path d={frame} stroke="#16285a" strokeWidth="20" /><path d={stubs} stroke="#16285a" strokeWidth="13" />
        <path d={frame} stroke="#c3cbd8" strokeWidth="13" /><path d={stubs} stroke="#c3cbd8" strokeWidth="6" />
      </g>
      {/* The Gamosa hangs over the core, so its target only shows while it is dragged. */}
      <g fill="none" stroke="#16285a" strokeWidth="2.5" strokeDasharray="7 7">
        {parts.filter(({ id }) => !fitted.includes(id) && (drag && !fitted.includes(drag.id) ? id === drag.id : id !== 'F'))
          .map(({ id, ghost }) => <path key={id} data-target={id} d={ghost} />)}
      </g>
      <path d="M660 626h280l24 44h-328z" fill="#c3cbd8" stroke="#16285a" strokeWidth="4" strokeLinejoin="round" />
      {parts.map(part => {
        const on = fitted.includes(part.id)
        const [home, away] = on ? [part.to, part.from] : [part.from, part.to]
        const dragged = drag?.id === part.id
        return <g key={part.id} ref={holdStill} className={`part ${part.shape}${dragged ? ' dragged' : ''}`} data-part={part.id}
          onClick={() => { if (!held.current.moved) toggle(part.id) }}
          onPointerDown={grab} onPointerMove={event => pull(event, part.id, home)}
          onPointerUp={event => drop(event, part.id, home, away)} onPointerCancel={() => setDrag(undefined)}
          style={{ transform: place(dragged ? drag.at : home), color: on ? '#fff' : '#c3cbd8', '--frame': place(part.from) } as CSSProperties}>
          <g className="moving">
            <use href={'#p-' + part.shape} />
            {part.id === 'A' && full && <g className="eyes" fill="#ff6a2b"><circle cx="-26" cy="-2" r="12" /><circle cx="26" cy="-2" r="12" /></g>}
          </g>
        </g>
      })}
    </svg>
    <div className="controls">
      <h2>Snap the parts off</h2>
      <p>Drag a part to its dashed outline, and drag it back to take it off. You can also press it in the picture or in this list.</p>
      <div className="parts">
        {parts.map(part => <button key={part.id} type="button" aria-pressed={fitted.includes(part.id)} onClick={() => toggle(part.id)}>
          <span><strong>{part.name}:</strong> {part.what}</span>
        </button>)}
      </div>
      <p role="status">{full ? 'It’s awake. Now come and build a real one.'
        : count ? `${count} of 7 parts fitted.` : 'All seven parts are on the frame.'}</p>
      <button type="button" className="button" onClick={() => setFitted(full ? [] : parts.map(part => part.id))}>
        {full ? 'Take it apart' : 'Build the rest'}
      </button>
    </div>
  </div>
}
