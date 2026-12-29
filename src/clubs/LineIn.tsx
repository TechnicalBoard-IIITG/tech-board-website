'use client'

import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react'
import { prefersStill } from './still'

// The gold tip slides into the socket before the link is followed.
export function LineIn({ href, children }: { href: string, children: ReactNode }) {
  const line = useRef<HTMLAnchorElement>(null)

  // The browser can bring this page back just as it was left.
  useEffect(() => {
    const unplug = () => line.current?.classList.remove('seated')
    window.addEventListener('pageshow', unplug)
    return () => window.removeEventListener('pageshow', unplug)
  }, [])

  function seat(event: MouseEvent) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || prefersStill()) return
    event.preventDefault()
    const link = line.current!
    if (link.classList.contains('seated')) return
    const plug = link.querySelector('.plug svg')!
    const tip = plug.querySelector('.tip')!.getBoundingClientRect()
    const hole = link.querySelector('.hole')!.getBoundingClientRect()
    // Hovering may already have nudged the plug.
    const nudge = parseFloat(getComputedStyle(plug).translate) || 0
    link.style.setProperty('--dx', `${nudge + hole.left + hole.width / 2 - tip.right}px`)
    link.style.setProperty('--dy', `${hole.top + hole.height / 2 - tip.top - tip.height / 2}px`)
    link.classList.add('seated')
    setTimeout(() => window.location.assign(link.href), 600)
  }

  return <a ref={line} className="line-in" href={href} onClick={seat}>{children}</a>
}
