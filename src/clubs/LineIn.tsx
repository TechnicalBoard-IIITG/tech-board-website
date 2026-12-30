'use client'

import gsap from 'gsap'
import { useEffect, useRef, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { holdStill } from './drag'
import { prefersStill } from './still'

const find = (link: Element, selector: string) => link.querySelector<SVGGElement>(selector)!
const box = (link: Element, selector: string) => find(link, selector).getBoundingClientRect()

const tipLength = 126
// All of the tip, then on until the collar covers the hole.
const seat = tipLength + 46

// The plug waits outside. Push it into the hole, or follow the link, and it goes in up
// to its collar before the next page opens.
export function LineIn({ href, children }: { href: string, children: ReactNode }) {
  const line = useRef<HTMLAnchorElement>(null)
  // How far the plug is from its place, in the units of the drawing.
  const plug = useRef({ x: 0, y: 0 })
  const hold = useRef<{ x: number, y: number, moved: boolean } | null>(null)
  // Where the tip meets the hole.
  const mouth = useRef(70)
  const dragged = useRef(false)
  const leaving = useRef(false)

  const unit = () => find(line.current!, '.plug svg').getBoundingClientRect().height / 130
  function measure() {
    const link = line.current!
    mouth.current = shown().x + (box(link, '.hole').left - box(link, '.tip').right) / unit()
  }

  // The hole guides the plug in: the nearer it is, the closer it lines up. The collar
  // stops it going too far.
  function shown() {
    const x = Math.min(plug.current.x, mouth.current + seat)
    const reach = Math.max(0, mouth.current - x)
    return { x, y: Math.max(-reach, Math.min(reach, plug.current.y)) }
  }

  // The cord bends to wherever the plug is.
  function draw() {
    const { x, y } = shown()
    const end = 652 + x
    for (const cord of line.current!.querySelectorAll('.braided path')) {
      cord.setAttribute('d', `M-2000 65H${end - 550}C${end - 275} 65 ${end - 275} ${65 + y} ${end} ${65 + y}`)
    }
    find(line.current!, '.head').setAttribute('transform', `translate(${x} ${y})`)
    // The clip moves with the head, so this keeps it at the hole.
    find(line.current!, 'clipPath path').setAttribute('transform', `translate(${892 + mouth.current - x} ${-y})`)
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
    measure()
    Object.assign(plug.current, shown())
    slide(mouth.current + seat, 0, 'power2.inOut')
    setTimeout(() => window.location.assign(line.current!.href), prefersStill() ? 0 : 600)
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
    measure()
    Object.assign(plug.current, shown())
    const scale = unit()
    hold.current = { x: event.clientX / scale - plug.current.x, y: event.clientY / scale - plug.current.y, moved: false }
    line.current!.setPointerCapture(event.pointerId)
  }

  function drag(event: PointerEvent) {
    const held = hold.current
    if (!held || !event.isPrimary) return
    const scale = unit()
    const x = event.clientX / scale - held.x
    const y = event.clientY / scale - held.y
    if (!held.moved && Math.hypot(x - plug.current.x, y - plug.current.y) * scale < 6) return
    held.moved = dragged.current = true
    Object.assign(plug.current, { x, y })
    draw()
  }

  function drop(event: PointerEvent) {
    const held = hold.current
    if (!held || !event.isPrimary) return
    hold.current = null
    Object.assign(plug.current, shown())
    // A third of the way in counts. Anything less slides back out.
    if (event.type === 'pointerup' && plug.current.x > mouth.current + tipLength / 3) connect()
    else slide(0, 0, 'power3.out')
  }

  return <a ref={line} className="line-in" href={href} draggable={false} onClick={follow}
    onPointerDown={grab} onPointerMove={drag} onPointerUp={drop} onPointerCancel={drop}>{children}</a>
}
