'use client'

import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { Arrival, WireNode } from './Arrival'
import { height, loss, roll, verdict, width, type contourMap } from './landscape'
import { prefersStill } from './still'

const first: [number, number] = [905, 265]
const clamp = (value: number, max: number) => Math.min(max, Math.max(0, value))

export function LossMap({ contours }: { contours: ReturnType<typeof contourMap> }) {
  const [rate, setRate] = useState(45)
  const [run, setRun] = useState(() => roll(first, 45))
  const [shown, setShown] = useState(run.points.length)
  const timer = useRef(0)
  const map = useRef<SVGSVGElement>(null)

  function play(start: [number, number], learningRate: number, delay = 0) {
    clearInterval(timer.current)
    const next = roll(start, learningRate)
    const all = next.points.length
    setRun(next)
    if (prefersStill()) {
      setShown(all)
      return
    }
    setShown(1)
    let step = 1 - Math.round(delay / 45)
    timer.current = window.setInterval(() => {
      step = Math.min(all, step + (all > 70 ? 2 : 1))
      if (step >= all) clearInterval(timer.current)
      setShown(Math.max(1, step))
    }, 45)
  }

  // The first marble rolls once the terrain has spread out from the minimum.
  useEffect(() => {
    if (!prefersStill()) play(first, 45, 1300)
    return () => clearInterval(timer.current)
  }, [])

  function drop(event: MouseEvent) {
    const box = map.current!.getBoundingClientRect()
    play([clamp((event.clientX - box.left) / box.width * width, width), clamp((event.clientY - box.top) / box.height * height, height)], rate)
  }

  function dropAnywhere() {
    // Phones crop the left of the map, so stay inside the visible part.
    const box = map.current!.getBoundingClientRect()
    const left = 90 + Math.max(0, -box.left / box.width * width)
    const bottom = Math.min(height, map.current!.closest('.map')!.clientHeight / box.height * height)
    play([left + Math.random() * (width - 90 - left), 80 + Math.random() * (bottom - 160)], rate)
  }

  const points = run.points.slice(0, shown)
  const steps = Math.max(1, run.points.length - 1)
  const [x, y] = points[points.length - 1]
  const route = 'M' + points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')
  const across = (step: number) => (44 + step / steps * 588).toFixed(1)
  const profile = points.map(([x, y], i) => `${across(i)} ${(136 - clamp(loss(x, y), 2.1) / 2.1 * 126).toFixed(1)}`).join('L')

  return <>
    <section id="map" className="map" aria-label="Loss landscape">
      <div className="terrain">
        <svg ref={map} onClick={drop} viewBox={`0 0 ${width} ${height}`} role="img"
          aria-label="A contour map of a loss landscape with a route rolling downhill. Press anywhere to drop a marble.">
          <g className="ground">
            {contours.depths.map((d, i) => <path key={i} d={d} fill={['#c3dfdc', '#a4cfce', '#82bbbd'][i]} fillRule="evenodd" />)}
            <path d="M144 0V820M288 0V820M432 0V820M576 0V820M720 0V820M864 0V820M1008 0V820M1152 0V820M1296 0V820M0 137H1440M0 274H1440M0 411H1440M0 548H1440M0 685H1440" stroke="#7fa7ab" strokeWidth=".8" fill="none" />
            <path d={contours.minor} fill="none" stroke="#b0713f" strokeWidth="1.1" />
            <path d={contours.major} fill="none" stroke="#98582a" strokeWidth="2.3" />
          </g>
          <g className="wide" stroke="#17383d" fill="none" strokeWidth="1.6">
            <path d="M-10 96L250 58L520 30L640 -10" /><path d="M242 50l16 16M258 50l-16 16M512 22l16 16M528 22l-16 16M72 74l16 16M88 74l-16 16" />
            <path className="pulse" d="M640 -10L520 30L250 58L-10 96" pathLength="100" />
          </g>
          <g className="phone" stroke="#17383d" fill="none" strokeWidth="2.6">
            <path d="M690 24L980 70L1450 6" /><path className="pulse" d="M1450 6L980 70L690 24" pathLength="100" />
          </g>
          <g className="places" textAnchor="middle">
            <text x="1100" y="482" fontSize="30">Global Minimum</text><text x="500" y="292">Local Minimum</text>
            <text x="792" y="196" fontSize="30" transform="rotate(24 792 196)">Overfit Ridge</text><text x="786" y="520" fontSize="24">Saddle Pass</text>
            <text x="1290" y="190">Noise Hill</text><text x="230" y="470">Vanishing Flats</text>
          </g>
          <g className="route">
            <path d={route} stroke="#fff" strokeWidth="8" /><path d={route} stroke="#b3126b" strokeWidth="4" />
            {points.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill="#b3126b" />)}
            <circle cx={points[0][0]} cy={points[0][1]} r="9" fill="#fff" stroke="#b3126b" strokeWidth="4" />
            <circle className="ball" cx={x} cy={y} r="14" fill="#b3126b" stroke="#fff" strokeWidth="4" />
          </g>
        </svg>
        <Arrival />
        <WireNode x="26.74%" y="5.37%" className="wide" />
        <WireNode x="84.38%" y="4.63%" className="phone" />
      </div>
      <div className="title">
        <h1>Mavericks</h1>
        <p>The Machine Learning Society of IIIT Guwahati</p>
      </div>
    </section>

    <section className="marble-controls pair panel" aria-label="Marble controls">
      <div>
        <p>Press anywhere on the map to drop a marble. It rolls downhill by gradient descent, the way most models learn.</p>
        <label htmlFor="rate"><span>Learning rate</span><span>{rate < 25 ? 'cautious' : rate < 60 ? 'sensible' : rate < 82 ? 'bold' : 'reckless'}</span></label>
        <input id="rate" type="range" min="1" max="100" value={rate} onChange={event => setRate(Number(event.target.value))} />
        <div className="actions">
          <button type="button" onClick={() => play(run.points[0], rate)}>Roll again from here</button>
          <button type="button" className="hollow" onClick={dropAnywhere}>Drop somewhere random</button>
        </div>
      </div>
      <div>
        <p role="status">{shown >= run.points.length ? verdict(run) : `Rolling. Step ${points.length - 1}, loss ${loss(x, y).toFixed(2)}.`}</p>
        <svg viewBox="0 0 640 170" role="img" aria-label="Loss at each step of the route">
          <path d="M44 8V136H632" fill="none" stroke="#8fb9bb" strokeWidth="2" />
          <path d={`M44 136L${profile}L${across(points.length - 1)} 136z`} fill="#2c5a60" />
          <path d={'M' + profile} fill="none" stroke="#ff8fc6" strokeWidth="3.5" strokeLinejoin="round" />
          <g fill="#d5e6e4" fontSize="21"><text x="44" y="162">step 0</text><text x="632" y="162" textAnchor="end">step {steps}</text><text transform="translate(30 76) rotate(-90)" textAnchor="middle">loss</text></g>
        </svg>
      </div>
    </section>
  </>
}
