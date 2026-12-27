'use client'

import { useEffect } from 'react'

// Only one element per document may own the "signal" transition name. As a page
// unloads, hand it to the diamond beside the link that leads to the next page.
function handOff(event: Event) {
  const url = (event as PageSwapEvent).activation?.entry.url
  if (!url) return
  const nodes = [...document.querySelectorAll<HTMLElement>('.node')]
  const matches = nodes.filter(node =>
    node.closest('a')?.pathname.replace(/\/$/, '') === new URL(url).pathname.replace(/\/$/, ''))
  const visible = matches.find(node => {
    const { top, bottom } = node.getBoundingClientRect()
    return bottom > 0 && top < innerHeight
  })
  if (!visible) return
  for (const node of nodes) node.style.viewTransitionName = 'none'
  visible.style.viewTransitionName = 'signal'
}

function restore() {
  for (const node of document.querySelectorAll<HTMLElement>('.node')) node.style.viewTransitionName = ''
}

export function SignalHandoff() {
  useEffect(() => {
    window.addEventListener('pageswap', handOff)
    window.addEventListener('pageshow', restore)
    return () => {
      window.removeEventListener('pageswap', handOff)
      window.removeEventListener('pageshow', restore)
    }
  }, [])
  return null
}
