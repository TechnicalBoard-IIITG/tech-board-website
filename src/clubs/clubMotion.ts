'use client'

import { useEffect, useLayoutEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import type { PageId } from './ClubPage'

gsap.registerPlugin(ScrollTrigger, SplitText)

// Page-load entrances live in each club's stylesheet. This file adds whatever
// depends on scrolling. Links are never hidden, only the text around them.

const enter = (trigger: Element, line = 85) =>
  ({ trigger, start: `clamp(top ${line}%)`, toggleActions: 'play none none reset' })
const scrub = (trigger: Element, start = 'top 95%', end = 'top 45%') =>
  ({ trigger, start, end: `clamp(${end})`, scrub: 0.4 })
const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector)

function programming() {
  // The sheet is still sliding out when positions are first measured.
  document.querySelector('.sheet')!.addEventListener('animationend', event => {
    if ((event as AnimationEvent).animationName === 'feed') refresh()
  })

  // Everything after the first page is printed a character column at a time.
  for (const line of all('.programming :is(section h2, .print)')) {
    gsap.fromTo(line, { clipPath: 'inset(0 100% 0 0)' }, {
      clipPath: 'inset(0 0% 0 0)',
      duration: line.matches('h2') ? 0.6 : 0.9,
      ease: 'steps(24)',
      clearProps: 'clipPath',
      scrollTrigger: enter(line, 88),
    })
  }

  const gamosa = document.querySelector('.gamosa')!
  gsap.fromTo('.gamosa pre', { clipPath: 'inset(0 0 100% 0)' }, {
    clipPath: 'inset(0 0 0% 0)', ease: 'steps(18)', scrollTrigger: scrub(gamosa, 'top 92%', 'top 55%'),
  })
}

function technocrats() {
  all('#steps article').forEach((article, step) => {
    const entrance = gsap.timeline({ scrollTrigger: enter(article, 70), defaults: { ease: 'back.out(1.5)', duration: 0.7 } })
    entrance.from(article.querySelector('.number'), { scale: 0, transformOrigin: '0 100%' }, 0)
    if (step === 0) {
      const [legs, left, right] = article.querySelectorAll('use')
      entrance.from(legs, { y: 160 }, 0.1).from(left, { x: -160 }, 0.25).from(right, { x: 160 }, 0.25)
        .from(article.querySelector('svg > path'), { opacity: 0, duration: 0.3 }, 0.8)
    } else {
      // New parts drop on to what the previous step already built.
      entrance.from(article.querySelectorAll('.fit'), { y: -420, stagger: 0.25, ease: 'bounce.out', duration: 0.9 }, 0.2)
    }
  })
  all('.cautions > div').forEach((caution, i) => {
    gsap.from(caution.querySelector('svg'), { rotation: -24, y: -14, duration: 1, delay: i * 0.15, ease: 'elastic.out(1.2, .35)', scrollTrigger: enter(caution) })
    gsap.fromTo(caution.querySelector('.mark'), { opacity: 1 }, { opacity: 0.2, duration: 0.16, delay: 0.5 + i * 0.15, repeat: 5, yoyo: true, ease: 'steps(1)', scrollTrigger: enter(caution) })
  })
  for (const list of all('#box dl, #box ul')) {
    gsap.from(list.children, { x: -40, opacity: 0, stagger: 0.12, duration: 0.6, ease: 'back.out(1.4)', scrollTrigger: enter(list) })
  }
}

function mavericks() {
  // The heading rolls downhill and settles.
  const heading = document.querySelector('#key h2')!
  const split = SplitText.create(heading, { type: 'words,chars', tag: 'span' })
  gsap.from(split.chars, { y: -56, opacity: 0, stagger: 0.022, duration: 0.8, ease: 'bounce.out', scrollTrigger: enter(heading) })
  all('.legend dl > div').forEach(entry => {
    const [icon, text] = entry.children
    gsap.from(icon, { scale: 0, rotation: -40, transformOrigin: '50% 90%', duration: 0.6, ease: 'back.out(2)', scrollTrigger: enter(entry, 88) })
    gsap.from(text, { x: 24, opacity: 0, duration: 0.6, ease: 'power3.out', scrollTrigger: enter(entry, 88) })
  })

  const legs = document.querySelector('.legs')!
  gsap.fromTo('.marble', { top: '0%' }, { top: '100%', ease: 'none', scrollTrigger: scrub(legs, 'top 80%', 'bottom 60%') })
  for (const leg of all('.legs li')) {
    gsap.fromTo(leg, { '--rule-scale': 0 }, { '--rule-scale': 1, duration: 0.8, ease: 'power2.inOut', scrollTrigger: enter(leg, 92) })
    gsap.from(leg.children, { x: -24, opacity: 0, stagger: 0.08, duration: 0.5, ease: 'power2.out', scrollTrigger: enter(leg, 88) })
  }
}

function gdg() {
  gsap.from('.cards > div', { y: 90, rotation: i => [-4, 3, -3][i], opacity: 0, stagger: 0.12, duration: 0.8, ease: 'back.out(1.3)', scrollTrigger: enter(document.querySelector('.cards')!) })
  // Scrolling brings the plug up to the socket, and it stops just outside.
  const line = document.querySelector('.line-in')!
  gsap.fromTo('.plug', { xPercent: -55 }, { xPercent: 0, ease: 'none', scrollTrigger: scrub(line, 'top 100%', 'top 60%') })
}

// The strip first shows the poles around the last page, then rolls to this one.
function roll(nav: Element) {
  const line = nav.querySelector('.line')!
  const stops = [...line.querySelectorAll<HTMLAnchorElement>('li a')]
  const middle = stops.findIndex(stop => stop.ariaCurrent)
  let last = -1
  try {
    last = stops.findIndex(stop => stop.pathname === sessionStorage.lastStop)
    sessionStorage.lastStop = stops[middle].pathname
  } catch { /* Storage is blocked, so the strip stays still. */ }
  if (last < 0 || last === middle) return
  // At most two poles, or the window would run past the ends of the line.
  const poles = gsap.utils.clamp(-2, 2, middle - last)
  gsap.from(line, {
    xPercent: poles * 100 / stops.length, duration: 1.1, ease: 'power3.inOut',
    onStart: () => line.classList.add('rolling'),
    onComplete: () => line.classList.remove('rolling'),
    scrollTrigger: { trigger: nav, start: 'clamp(top 85%)', once: true },
  })
}

function shared() {
  // The woven band is the thread through all five pages, so it always runs in.
  if (document.querySelector('.woven')) {
    gsap.fromTo('.woven', { clipPath: 'inset(0 100% 0 0)' }, {
      clipPath: 'inset(0 0% 0 0)', ease: 'none', scrollTrigger: scrub(document.querySelector('.gamosa')!, 'top 100%', 'top 45%'),
    })
  }
  const joinHeading = document.querySelector('#join h2')!
  if (!document.querySelector('.programming, .board')) {
    const split = SplitText.create(joinHeading, { type: 'words', tag: 'span' })
    gsap.from(split.words, { yPercent: 60, opacity: 0, stagger: 0.09, duration: 0.7, ease: 'power3.out', scrollTrigger: enter(joinHeading) })
  }

  const wire = document.querySelector('.wire')!
  gsap.fromTo('.weave', { xPercent: 0 }, { xPercent: -19.463, ease: 'none', scrollTrigger: { trigger: wire, start: 'top bottom', end: 'max', scrub: 0.4 } })
  gsap.from('.next strong', { x: -70, duration: 0.8, ease: 'power3.out', scrollTrigger: enter(wire, 80) })
  // The live stretch of cable draws towards the next stop, then carries signals.
  const nav = wire.querySelector('nav')!
  roll(nav)
  gsap.fromTo('.wire .route', { clipPath: 'inset(-20px 100% -20px 0)' }, {
    clipPath: 'inset(-20px 0% -20px 0)', duration: 0.9, ease: 'power2.inOut', scrollTrigger: enter(nav, 95),
  })
  const carry = (live: boolean) => () => { wire.classList.toggle('live', live) }
  ScrollTrigger.create({ trigger: nav, start: 'clamp(top 95%)', onEnter: carry(true), onLeaveBack: carry(false) })
}

// The five board pages share one vocabulary: prompts type, headings rise and
// anything marked data-stagger arrives in order.
function board() {
  for (const prompt of all('.prompt')) {
    gsap.fromTo(prompt, { clipPath: 'inset(0 100% 0 -10vw)' }, {
      clipPath: 'inset(0 0% 0 -10vw)', duration: 0.6, ease: `steps(${prompt.textContent!.length})`, clearProps: 'clipPath', scrollTrigger: enter(prompt, 92),
    })
  }
  for (const heading of all('.board :is(.rise, #join h2)')) {
    const split = SplitText.create(heading, { type: 'words,chars', tag: 'span' })
    gsap.from(split.chars, { yPercent: 70, opacity: 0, stagger: 0.02, duration: 0.5, ease: 'power3.out', scrollTrigger: enter(heading, 92) })
  }
  for (const list of all('[data-stagger]')) {
    gsap.from(list.children, { y: Number(list.dataset.stagger), opacity: 0, stagger: 0.06, duration: 0.6, ease: 'back.out(1.3)', clearProps: 'transform,opacity', scrollTrigger: enter(list, 92) })
  }
}

// The basement door swings in about its left jamb once the section arrives.
function projects() {
  board()
  const swing = gsap.timeline({ scrollTrigger: enter(document.querySelector('.door')!, 70), defaults: { duration: 1.4, ease: 'power2.inOut' } })
  swing.from('.leaf', { attr: { points: '133,3 287,3 287,270 133,270' } }, 0)
    .from('.knob', { attr: { cx: 268, cy: 146, rx: 5, ry: 5 } }, 0)
    .from('.feet', { opacity: 1, duration: 0.3 }, 0)
}

// Each group arrives as 0s and 1s. They run along its wire, drop down their column and
// turn into the characters of the real text, which is only transparent until then.
function resources() {
  board()
  const rows = (aisle: Element) => [...aisle.querySelectorAll<HTMLElement>('li')]
  const aisles = all('.aisle')
  const running = new Set<() => void>()

  function deliver(aisle: HTMLElement) {
    const list = aisle.querySelector('ul')
    if (!list) return
    const wire = -parseFloat(getComputedStyle(aisle, '::before').left)
    const { left, top, width } = aisle.getBoundingClientRect()
    const height = list.getBoundingClientRect().bottom - top
    const canvas = document.createElement('canvas')
    const pen = canvas.getContext('2d')
    if (!pen) return rows(aisle).forEach(show)
    const sharp = Math.min(devicePixelRatio, 2)
    canvas.className = 'rain'
    canvas.ariaHidden = 'true'
    canvas.width = (width + wire) * sharp
    canvas.height = height * sharp
    canvas.style.cssText = `left: ${-wire}px; width: ${width + wire}px; height: ${height}px`
    pen.scale(sharp, sharp)

    const range = document.createRange()
    const bits = rows(aisle).flatMap((row, i) => {
      const texts = document.createTreeWalker(row, NodeFilter.SHOW_TEXT)
      const found = []
      while (texts.nextNode()) {
        const text = texts.currentNode as Text
        const { fontWeight, fontSize, fontFamily, color } = getComputedStyle(text.parentElement!)
        const font = `${fontWeight} ${fontSize} ${fontFamily}`
        pen.font = font
        const rise = pen.measureText('0').fontBoundingBoxAscent
        for (let j = 0; j < text.length; j++) {
          if (!text.data[j].trim()) continue
          range.setStart(text, j)
          range.setEnd(text, j + 1)
          const at = range.getBoundingClientRect()
          const drop = i * .16 + Math.random() * .55 + .3
          found.push({ char: text.data[j], font, color, x: at.left - left + wire, y: at.top - top + rise, drop, land: drop + .45, settle: drop + .6 + Math.random() * .3 })
        }
      }
      return found
    })
    aisle.append(canvas)

    const clock = { now: 0 }
    const draw = () => {
      const { now } = clock
      pen.clearRect(0, 0, width + wire, height)
      for (const bit of bits) {
        const digit = Math.random() < .5 ? '0' : '1'
        pen.font = bit.font
        if (now >= bit.settle) {
          pen.fillStyle = bit.color
          pen.fillText(bit.char, bit.x, bit.y)
        } else if (now >= bit.land) {
          pen.fillStyle = '#f0899a'
          pen.fillText(digit, bit.x, bit.y)
        } else if (now >= bit.drop) {
          // A short tail follows each digit down.
          for (const [behind, colour] of [[.1, '#4a3548'], [.05, '#8f5468'], [0, '#f0899a']] as const) {
            const fall = Math.max(0, (now - behind - bit.drop) / .45)
            pen.fillStyle = colour
            pen.fillText(digit, bit.x, 18 + (bit.y - 18) * fall ** 1.6)
          }
        } else if (now >= bit.drop - .3) {
          // Along the wire, in steps so the digits stay readable.
          pen.fillStyle = '#f0899a'
          pen.fillText(digit, Math.round(bit.x * (now - bit.drop + .3) / .3 / 10) * 10, 18)
        }
      }
    }
    const finish = () => {
      if (!running.delete(finish)) return
      fall.kill()
      canvas.remove()
      rows(aisle).forEach(show)
    }
    const end = Math.max(...bits.map(({ settle }) => settle)) + .05
    const fall = gsap.to(clock, { now: end, duration: end, ease: 'none', onUpdate: draw, onComplete: finish })
    running.add(finish)
    // The keyboard never waits.
    aisle.addEventListener('focusin', finish, { once: true })
  }

  const show = (row: HTMLElement) => { row.style.removeProperty('opacity') }
  const finishAll = () => running.forEach(finish => finish())
  // Not a ScrollTrigger: a search moves the groups, and none may stay hidden.
  const watch = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) if (isIntersecting) {
      watch.unobserve(target)
      deliver(target as HTMLElement)
    }
  }, { rootMargin: '0px 0px -20%' })
  for (const aisle of aisles) {
    rows(aisle).forEach(row => { row.style.opacity = '0' })
    watch.observe(aisle)
  }
  // A search or a new window size moves the text, so whatever is still falling lands.
  const form = document.querySelector('#stock form')!
  form.addEventListener('input', finishAll)
  form.addEventListener('click', finishAll)
  window.addEventListener('resize', finishAll)
  return () => {
    watch.disconnect()
    finishAll()
    form.removeEventListener('input', finishAll)
    form.removeEventListener('click', finishAll)
    window.removeEventListener('resize', finishAll)
    aisles.flatMap(rows).forEach(show)
  }
}

const motions: Record<PageId, () => void | (() => void)> = { entropy: board, events: board, projects, team: board, resources, programming, technocrats, mavericks, gdg }

// Links within the page scroll there. The browser still does the jump, the focus and the address.
let headed = { to: '', at: -Infinity }
function glide({ target, timeStamp }: MouseEvent) {
  const link = (target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
  if (!link) return
  headed = { to: link.hash.slice(1), at: timeStamp }
  document.documentElement.classList.add('glide')
  setTimeout(() => document.documentElement.classList.remove('glide'), 100)
}

// Measuring again stops a scroll that has just begun, so set off again.
function refresh() {
  ScrollTrigger.refresh()
  if (performance.now() - headed.at < 3000) document.getElementById(headed.to)?.scrollIntoView({ behavior: 'smooth' })
}

export function ClubMotion({ id }: { id: PageId }) {
  useEffect(() => {
    document.addEventListener('click', glide)
    return () => document.removeEventListener('click', glide)
  }, [])
  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const stop = motions[id]()
      shared()
      let active = true
      document.fonts.ready.then(() => { if (active) refresh() })
      return () => {
        active = false
        stop?.()
      }
    })
    return () => media.revert()
  }, [id])
  return null
}
