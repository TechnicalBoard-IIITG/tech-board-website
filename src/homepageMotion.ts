'use client'

import { useLayoutEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

function homepageMotion() {
  const media = gsap.matchMedia()

  media.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.from('.intro h1', {
      y: 8,
      opacity: 0.55,
      duration: 0.42,
      ease: 'power2.out',
      clearProps: 'opacity,transform',
      scrollTrigger: { trigger: '.intro h1', start: 'top bottom', once: true },
    })

    gsap.fromTo('.terminal', { '--terminal-opacity': 0.82 }, {
      '--terminal-opacity': 1,
      duration: 0.36,
      scrollTrigger: { trigger: '.terminal', start: 'top bottom', once: true },
    })

    for (const section of document.querySelectorAll('main > *, footer')) {
      gsap.fromTo(section, { '--guide-opacity': 0.55 }, {
        '--guide-opacity': 1,
        ease: 'none',
        scrollTrigger: { trigger: section, start: 'top bottom', end: 'clamp(top 60%)', scrub: true },
      })
    }
  })

  return () => media.revert()
}

export function HomepageMotion() {
  useLayoutEffect(homepageMotion, [])
  return null
}
