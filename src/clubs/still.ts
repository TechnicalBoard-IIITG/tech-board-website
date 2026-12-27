export const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Run once when the element is properly on screen.
export function onceVisible(element: Element, run: () => void, threshold = 0.4) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    observer.disconnect()
    run()
  }, { threshold })
  observer.observe(element)
  return () => observer.disconnect()
}
