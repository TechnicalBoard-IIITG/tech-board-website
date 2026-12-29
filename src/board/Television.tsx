'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Arrival, WireNode } from '../clubs/Arrival'
import { prefersStill } from '../clubs/still'
import { months, type BoardEvent } from '../content'
import { Prompt } from './Prompt'
import { Weave } from './weave'

const width = 200
const height = 150

// Someone stands in the static. Every empty channel brings them a little closer.
function inFigure(x: number, y: number, near: number) {
  const size = 26 + near * 17
  const u = (x - 137) / size
  const v = (y - (128 + near * 26 - size * 2.7)) / size
  if (v < 0 || v > 2.7) return false
  if (v < 0.42) return (u * u) / 0.032 + ((v - 0.22) ** 2) / 0.045 < 1
  if (v < 1.55) return Math.abs(u) < 0.13 + Math.min(0.2, (v - 0.42) * 0.7)
  return Math.abs(u) < 0.26 && Math.abs(u) > (v - 1.55) * 0.05
}

function paint(canvas: HTMLCanvasElement, clear: boolean, near: number) {
  const context = canvas.getContext('2d')!
  const image = context.createImageData(width, height)
  const roll = Math.floor(Date.now() / 60) % (height + 40)
  for (let y = 0; y < height; y++) {
    const band = Math.abs(y - roll) < 7
    for (let x = 0; x < width; x++) {
      const noise = Math.random()
      let color: number[]
      if (clear) {
        const shade = (y % 3 ? 0 : -9) + (noise - 0.5) * 12 - (band ? 12 : 0)
        color = [211 + shade, 220 + shade, 232 + shade]
      } else {
        let shade = inFigure(x, y, near) ? 22 + noise * (noise > 0.88 ? 150 : 44) : 40 + noise * 190
        if (band) shade = shade * 0.7 + 60
        color = [shade, shade * 0.97, shade * 1.06]
      }
      image.data.set([...color, 255], (y * width + x) * 4)
    }
  }
  context.putImageData(image, 0, 0)
}

export function Television({ events, first, register, children }: { events: BoardEvent[], first: number, register: boolean, children: ReactNode }) {
  const [channel, setChannel] = useState(first)
  const [near, setNear] = useState(0)
  const canvas = useRef<HTMLCanvasElement>(null)
  const on = (index: number) => events.filter(({ month }) => month === months[index])
  const shows = on(channel)
  const clear = shows.length > 0

  useEffect(() => {
    const screen = canvas.current!
    paint(screen, clear, near)
    if (prefersStill()) return
    const timer = setInterval(() => {
      const { top, bottom } = screen.getBoundingClientRect()
      if (bottom > 0 && top < innerHeight) paint(screen, clear, near)
    }, 90)
    return () => clearInterval(timer)
  }, [channel, clear, near])

  function tune(index: number) {
    const next = (index + 12) % 12
    if (next === channel) return
    setChannel(next)
    if (!on(next).length) setNear(Math.min(4, near + 1))
  }
  function seek() {
    const ahead = months.map((_, i) => (channel + 1 + i) % 12).find(index => on(index).length)
    if (ahead !== undefined) tune(ahead)
  }

  return <>
    <section className="hero" aria-label="Television">
      <div className="wires low">
        <svg viewBox="0 0 1440 240" aria-hidden="true">
          <g><path d="M-20 20Q60 40 122 34Q400 96 760 60" /><path d="M-20 44Q60 60 122 52Q400 120 760 84" /></g>
          <path className="pulse" d="M122 34Q400 96 760 60" pathLength="100" />
          <path className="post" d="M118 10h9l4 230h-17zM74 32h96v6h-96zM86 50h72v5h-72zM0 240V176L82 140 170 176V196H250V160H372V198L470 160 570 200V210H1440V240z" />
        </svg>
        <Arrival />
        <WireNode x="34.72%" y="40.17%" />
      </div>
      <div className="stage">
        <div className="pitch">
          <h1>stay tuned</h1>
          <p>Twelve channels, one for each month. When a club has something on, the picture clears.</p>
          <div className="actions">
            {register && <a className="button" href="#register">register</a>}
            <button className="button" type="button" onClick={seek}>find a signal</button>
          </div>
        </div>
        <div className="television">
          <svg className="aerial" viewBox="0 0 800 130" aria-hidden="true"><path d="M392 130L196 8M408 130L640 22" stroke="#17131f" strokeWidth="5" /><path d="M189 8a7 7 0 1 0 14 0a7 7 0 1 0-14 0M633 22a7 7 0 1 0 14 0a7 7 0 1 0-14 0M330 130q70-44 140 0z" /></svg>
          <div className="set">
            <div className="tube">
              <canvas ref={canvas} width={width} height={height} aria-hidden="true" />
              <div role="status" data-clear={clear || undefined}>
                <div className="tags"><span>ch {String(channel + 1).padStart(2, '0')}</span><span>{clear ? 'signal' : 'no signal'}</span></div>
                <div>
                  <p className="month"><span>{months[channel].toLowerCase()}</span></p>
                  {shows.map(({ title, host, month, year, details }) => <p key={title}>
                    <strong>{title}</strong><br /><span>{host}, {year ? `${month} ${year}` : `${month}, year to be announced`}{details && `, ${details}`}</span>
                  </p>)}
                  {!clear && <p><strong>Nothing on this month.</strong><br /><span>Please don’t adjust your set.</span></p>}
                </div>
              </div>
            </div>
            <div className="knobs">
              <button type="button" onClick={() => tune(channel + 1)} aria-label="Next channel">+</button>
              <button type="button" onClick={() => tune(channel - 1)} aria-label="Previous channel">−</button>
              <svg viewBox="0 0 60 110" aria-hidden="true"><path d="M4 8h52M4 22h52M4 36h52M4 50h52M4 64h52M4 78h52M4 92h52" stroke="#453c55" strokeWidth="4" /></svg>
            </div>
          </div>
          <svg className="legs" viewBox="0 0 800 110" preserveAspectRatio="none" aria-hidden="true"><path d="M120 0h26L104 110H88zM654 0h26L712 110H696z" /></svg>
        </div>
      </div>
      <Weave seed={months[channel]} label="A gamosa border that changes with every channel" />
    </section>
    <div className="schedule">
    <section id="months" className="guided" aria-label="Months">
      <Prompt>ls /dev/months</Prompt>
      <div className="dial" role="group" aria-label="Channels">
        {months.map((month, i) => {
          const count = on(i).length
          return <button key={month} type="button" aria-pressed={i === channel} onClick={() => tune(i)}
            aria-label={`${month}, ${count ? count + (count > 1 ? ' events' : ' event') : 'no events'}`}>
            {month.slice(0, 3).toLowerCase()}<span aria-hidden="true">{'|'.repeat(count)}</span>
          </button>
        })}
      </div>
      <p className="key"><span>|</span> one event. Everything else is static.</p>
    </section>
    {children}
    </div>
  </>
}
