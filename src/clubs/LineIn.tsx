'use client'

import gsap from 'gsap'
import { useEffect, useRef, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { holdStill } from './drag'
import { prefersStill } from './still'

const find = (link: Element, selector: string) => link.querySelector<SVGGElement>(selector)!
const box = (link: Element, selector: string) => find(link, selector).getBoundingClientRect()

// Has the tip reached the ring?
function onSocket(link: Element) {
  const tip = box(link, '.tip')
  const ring = box(link, '.ring')
  return tip.right > ring.left && Math.abs(tip.top + tip.height / 2 - ring.top - ring.height / 2) < ring.height * .7
}

// The plug rests in the ring. Pull it out and put it back, or follow the link, and it
// goes in up to its collar before the next page opens.
export function LineIn({ href, children }: { href: string, children: ReactNode }) {
  const line = useRef<HTMLAnchorElement>(null)
  // How far the plug is from its place, in the units of the drawing.
  const plug = useRef({ x: 0, y: 0 })
  const hold = useRef<{ x: number, y: number, moved: boolean, out: boolean } | null>(null)
  const dragged = useRef(false)
  const leaving = useRef(false)

  // The cord bends to wherever the plug is.
  function draw() {
    const { x, y } = plug.current
    const end = 652 + x
    for (const cord of line.current!.querySelectorAll('.braided path')) {
      cord.setAttribute('d', `M-2000 65H${end - 550}C${end - 275} 65 ${end - 275} ${65 + y} ${end} ${65 + y}`)
    }
    find(line.current!, '.head').setAttribute('transform', `translate(${x} ${y})`)
    find(line.current!, 'pattern').setAttribute('patternTransform', `translate(${x} ${29 + y})`)
  }

  function slide(x: number, y: number, ease: string) {
    gsap.to(plug.current, { x, y, ease, duration: prefersStill() ? 0 : .5, overwrite: true, onUpdate: draw })
  }

  useEffect(() => {
    const link = line.current!
    const place = plug.current
    // The browser can bring this page back just as it was left.
    const unplug = () => {
      gsap.killTweensOf(place)
      Object.assign(place, { x: 0, y: 0 })
      leaving.current = false
      draw()
    }
    const release = holdStill(find(link, '.head'))
    window.addEventListener('pageshow', unplug)
    return () => {
      gsap.killTweensOf(place)
      release()
      window.removeEventListener('pageshow', unplug)
    }
  }, [])

  function connect() {
    if (leaving.current) return
    leaving.current = true
    const link = line.current!
    const scale = find(link, '.plug svg').getBoundingClientRect().height / 130
    const { x } = plug.current
    slide(x + (box(link, '.ring').left - box(link, '.tip').left) / scale - 12, 0, 'power2.inOut')
    setTimeout(() => window.location.assign(link.href), prefersStill() ? 0 : 600)
  }

  function follow(event: MouseEvent) {
    // Letting go after a drag also counts as a click. Keyboard clicks have no detail.
    if (dragged.current && event.detail) return event.preventDefault()
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || prefersStill()) return
    event.preventDefault()
    connect()
  }

  function grab(event: PointerEvent) {
    dragged.current = false
    if (event.button || !event.isPrimary || leaving.current || !(event.target as Element).closest('.head')) return
    gsap.killTweensOf(plug.current)
    const scale = find(line.current!, '.plug svg').getBoundingClientRect().height / 130
    hold.current = { x: event.clientX / scale - plug.current.x, y: event.clientY / scale - plug.current.y, moved: false, out: false }
    line.current!.setPointerCapture(event.pointerId)
  }

  function drag(event: PointerEvent) {
    const held = hold.current
    if (!held || !event.isPrimary) return
    const scale = find(line.current!, '.plug svg').getBoundingClientRect().height / 130
    const x = event.clientX / scale - held.x
    const y = event.clientY / scale - held.y
    if (!held.moved && Math.hypot(x - plug.current.x, y - plug.current.y) * scale < 6) return
    held.moved = dragged.current = true
    Object.assign(plug.current, { x, y })
    draw()
    if (!onSocket(line.current!)) held.out = true
  }

  function drop(event: PointerEvent) {
    const held = hold.current
    if (!held || !event.isPrimary) return
    hold.current = null
    if (event.type === 'pointerup' && held.out && onSocket(line.current!)) connect()
    else slide(0, 0, 'back.out(1.4)')
  }

  return <a ref={line} className="line-in" href={href} draggable={false} onClick={follow}
    onPointerDown={grab} onPointerMove={drag} onPointerUp={drop} onPointerCancel={drop}>{children}</a>
}
