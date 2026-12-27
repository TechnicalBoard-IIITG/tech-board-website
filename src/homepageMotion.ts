'use client'

import { useLayoutEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(ScrollTrigger, SplitText)

function revealHeader() {
  const title = SplitText.create('h1', { type: 'words,chars', tag: 'span' })
  const entrance = gsap.timeline({
    defaults: { ease: 'power3.out', duration: 0.6, clearProps: 'opacity,transform' },
    scrollTrigger: { trigger: 'header', start: 'top bottom', toggleActions: 'play none restart none' },
  })
  entrance
    .from('nav a', { opacity: 0.3, stagger: 0.06 }, 0)
    .from('.connection', { opacity: 0.2, stagger: 0.08, clearProps: 'opacity' }, 0)
    .from('.welcome p', { y: 14, opacity: 0.35 }, 0)
    .from('h1', { opacity: 0.55, duration: 0.42 }, 0)
    .from(title.chars, { yPercent: 38, stagger: 0.025 }, 0)
    .from('.welcome a', { opacity: 0.35 }, 0.18)
}

function revealRows() {
  const rows = document.querySelectorAll(
    '.label, h3, .links, .shortcuts, #entropy h2, #entropy strong, footer a, address',
  )
  for (const row of rows) {
    gsap.from(row, {
      opacity: 0.35,
      y: row.matches('a, .links, .shortcuts') ? 0 : 22,
      ease: 'power3.out',
      duration: 0.65,
      clearProps: 'opacity,transform',
      scrollTrigger: { trigger: row, start: 'clamp(top 98%)', toggleActions: 'play none none reset' },
    })
  }

  for (const list of document.querySelectorAll('#entropy ul, .directory ul, footer dl')) {
    gsap.from(list.children, {
      y: list.querySelector('a') ? 0 : 18,
      opacity: 0.25,
      duration: 0.55,
      stagger: 0.065,
      ease: 'power2.out',
      clearProps: 'opacity,transform',
      scrollTrigger: { trigger: list, start: 'clamp(top 96%)', toggleActions: 'play none none reset' },
    })
  }
}

function revealText(element: Element) {
  const heading = element.matches('h2')
  const split = SplitText.create(element, {
    type: heading ? 'words,chars' : 'words',
    tag: 'span',
  })

  gsap.from(heading ? split.chars : split.words, {
    opacity: heading ? 0.2 : 0.48,
    y: heading ? '0.7em' : '0.65em',
    stagger: { amount: heading ? 0.34 : 0.46 },
    duration: 0.62,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: element,
      start: 'clamp(top bottom)',
      toggleActions: 'play none none reset',
    },
  })
}

function assembleArt(art: Element) {
  // Keep literal spaces and line breaks so the monospace columns stay aligned.
  const original = art.textContent ?? ''
  const glyphs: HTMLSpanElement[] = []
  const fragment = document.createDocumentFragment()
  for (const char of original) {
    if (/\s/.test(char)) {
      fragment.append(char)
      continue
    }
    const glyph = document.createElement('span')
    glyph.textContent = char
    glyphs.push(glyph)
    fragment.append(glyph)
  }
  art.replaceChildren(fragment)

  gsap.from(glyphs, {
    x: 'random(-30, 30)',
    y: 'random(12, 65)',
    rotation: 'random(-40, 40)',
    opacity: 0.1,
    color: '#f0899a',
    stagger: { amount: 0.5, from: 'random' },
    duration: 1,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: art,
      start: 'top bottom',
      end: 'top 55%',
      scrub: 0.35,
    },
  })
  return () => { art.textContent = original }
}

function homepageMotion() {
  const media = gsap.matchMedia()

  media.add('(prefers-reduced-motion: no-preference)', () => {
    revealHeader()
    revealRows()
    document.querySelectorAll('h2:not(#entropy h2), main p, footer p').forEach(revealText)
    const restoreArt = Array.from(document.querySelectorAll('article pre, #entropy h2 > span'), assembleArt)

    gsap.fromTo('.terminal', { '--terminal-opacity': 0.45 }, {
      '--terminal-opacity': 1,
      duration: 0.65,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.terminal', start: 'top bottom', toggleActions: 'play none none reset' },
    })

    for (const section of document.querySelectorAll('main > *, footer')) {
      gsap.fromTo(section, { '--guide-opacity': 0.55 }, {
        '--guide-opacity': 1,
        ease: 'none',
        scrollTrigger: { trigger: section, start: 'top bottom', end: 'clamp(top 60%)', scrub: true },
      })
    }
    return () => restoreArt.forEach(restore => restore())
  })

  return () => media.revert()
}

export function HomepageMotion() {
  useLayoutEffect(homepageMotion, [])
  return null
}
