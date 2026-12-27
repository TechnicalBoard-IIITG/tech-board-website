'use client'

import { useEffect, useRef, useState } from 'react'
import { prefersStill } from '../clubs/still'

const line = (from: number, to: number, y: number) => {
  const start = from + 5
  const end = Math.max(start, to - 5)
  return `M${start} ${y - 5}H${end}a5 5 0 0 1 0 10H${start}a5 5 0 0 1 0 -10z`
}

// Drawn in rounded scanlines, like the big titles. Open runs from 0 (shut) to 1.
function eye(lookX: number, lookY: number, open: number) {
  const irisX = 350 + lookX * 92
  const irisY = 232 + lookY * 34
  let lid = ''
  let iris = ''
  for (let y = 41; y < 400; y += 14) {
    let start = 0
    let kind = 0
    for (let x = 40; x <= 662; x += 6) {
      const u = (x - 350) / 285
      const half = Math.abs(u) < 1 ? 148 * (1 - u * u) ** 0.8 : -1
      const top = 272 - (half + 40) * open
      const low = 232 + half * 0.82
      let next = 0
      if (half >= 0 && x < 660) {
        const distance = Math.hypot(x - irisX, y - irisY)
        if (Math.abs(y - top) < 30 - Math.abs(u) * 14.4 || Math.abs(y - low) < 8) next = 1
        else if (y > top && y < low) {
          if (distance < 44) next = Math.hypot(x - irisX + 16, y - irisY + 18) < 12 ? 0 : 1
          else if (distance < 98 && (distance > 84 || Math.floor((Math.atan2(y - irisY, x - irisX) + 3.2) * 7) % 3 !== 0)) next = 2
        } else if (y < top && Math.abs(y - (top - 50)) < 7 && Math.abs(u) < 0.72) next = 1
      }
      if (next === kind) continue
      if (kind && x - start > 8) {
        if (kind === 1) lid += line(start, x, y)
        else iris += line(start, x, y)
      }
      start = x
      kind = next
    }
  }
  return { lid, iris }
}

export function Eye() {
  const [look, setLook] = useState({ x: -0.55, y: 0.35 })
  const [open, setOpen] = useState(1)
  const drawing = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (prefersStill()) return
    const clamp = (value: number) => Math.max(-1, Math.min(1, value))
    function follow({ clientX, clientY }: PointerEvent) {
      const { left, top, width, height } = drawing.current!.getBoundingClientRect()
      const x = Math.round(clamp((clientX - left - width / 2) / 520) * 14) / 14
      const y = Math.round(clamp((clientY - top - height / 2) / 360) * 8) / 8
      setLook(old => old.x === x && old.y === y ? old : { x, y })
    }
    let lids: ReturnType<typeof setTimeout>[] = []
    const blink = setInterval(() => {
      lids = [0.5, 0.1, 0.5, 1].map((step, i) => setTimeout(() => setOpen(step), i * 60))
    }, 5200)
    window.addEventListener('pointermove', follow)
    window.addEventListener('pointerdown', follow)
    return () => {
      clearInterval(blink)
      lids.forEach(clearTimeout)
      window.removeEventListener('pointermove', follow)
      window.removeEventListener('pointerdown', follow)
    }
  }, [])

  const { lid, iris } = eye(look.x, look.y, open)
  return <svg ref={drawing} viewBox="0 0 700 430" role="img" aria-label="An eye on a screen. It follows your pointer.">
    <path d={lid} fill="#17131f" /><path className="iris" d={iris} fill="#7d1029" />
  </svg>
}
