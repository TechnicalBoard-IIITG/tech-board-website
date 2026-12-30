import { gsap } from 'gsap'

// Layout position in the page, ignoring any transform in progress.
export function pagePosition(element: HTMLElement) {
  let x = 0
  let y = 0
  for (let node: Element | null = element; node instanceof HTMLElement; node = node.offsetParent) {
    x += node.offsetLeft
    y += node.offsetTop
  }
  return { x, y }
}

const top = (target: HTMLElement) => pagePosition(target).y - parseFloat(getComputedStyle(target).scrollMarginTop)

let travel: gsap.core.Tween | undefined
const stop = () => { travel?.kill() }

/* Links within a page scroll there, or jump with reduced motion. Native smooth scrolling is not
   used: the browser can drop it when it starts just as another scroll ends, which left the page
   where it was. `aim` may name another scroll position for a target. */
export function followPageLinks(aim?: (target: HTMLElement, link: Element) => (() => number) | undefined) {
  function follow(event: MouseEvent) {
    if (event.defaultPrevented || event.button || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
    const target = link && document.getElementById(link.hash.slice(1))
    if (!target) return
    event.preventDefault()
    stop()
    const to = aim?.(target, link) ?? (() => top(target))
    const from = window.scrollY
    // The browser still sets the address, history, :target and focus. It also jumps, which is undone before it shows.
    window.location.assign(link.hash)
    // The jump waits for layout, so ask for it here. Otherwise it lands after the lines below.
    target.getBoundingClientRect()
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return window.scrollTo(0, to())
    window.scrollTo(0, from)
    let last = window.scrollY
    const progress = { value: 0 }
    travel = gsap.to(progress, {
      value: 1,
      duration: 0.8,
      ease: 'power2.inOut',
      onUpdate() {
        // Something else moved the page, such as the back button.
        if (Math.abs(window.scrollY - last) > 100) return stop()
        // Measured on every frame, since late fonts and entrances move the target.
        window.scrollTo(0, from + (to() - from) * progress.value)
        last = window.scrollY
      },
    })
  }

  const takeOver = ['wheel', 'touchstart', 'pointerdown', 'keydown']
  document.addEventListener('click', follow)
  for (const type of takeOver) window.addEventListener(type, stop, { passive: true })
  return () => {
    stop()
    document.removeEventListener('click', follow)
    for (const type of takeOver) window.removeEventListener(type, stop)
  }
}
