'use client'

import { useLayoutEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(ScrollTrigger, SplitText)

// Distance each layer sinks while the header scrolls away, as a share of the
// artwork height. The street stays put, so larger numbers read as further away.
const depths = { sun: 0.24, 'hills-far': 0.09, 'hills-near': 0.06, city: 0.03 }

const layer = (name: string) => `[data-layer="${name}"]`

// Fire once the element is properly on screen. Blocks at the end of the page may
// never climb that high, so they fire just before the scroll runs out.
function onEnter(trigger: Element, line = 0.94) {
  return {
    trigger,
    start: () => Math.min(
      trigger.getBoundingClientRect().top + window.scrollY - window.innerHeight * line,
      ScrollTrigger.maxScroll(window) - 2,
    ),
    toggleActions: 'play none none reset',
  }
}

// A block low in a section that nearly fits the window can come to rest low in it.
// Scroll-linked motion ends just before that, or at 60% if higher.
function restLine(trigger: Element) {
  const section = trigger.closest('main > *')!
  const height = window.innerHeight
  if (section.clientHeight > height * 1.25) return 'top 60%'
  const offset = trigger.getBoundingClientRect().top - section.getBoundingClientRect().top
  return `top ${Math.max(60, (offset / height) * 100 + 5)}%`
}

// The four clubs sit close together, so their text keeps pace with a quick scroll.
const pace = (element: Element) => element.closest('#clubs') ? 0.55 : 1

function revealHeader() {
  const title = SplitText.create('h1', { type: 'words,chars', tag: 'span' })
  const entrance = gsap.timeline({
    defaults: { ease: 'power3.out', duration: 0.7, clearProps: 'opacity,transform' },
    scrollTrigger: { trigger: 'header', start: 'top bottom', toggleActions: 'play none restart none' },
  })
  entrance
    .from('.connection', { opacity: 0, stagger: 0.07, clearProps: 'opacity' }, 0.15)
    .from('.welcome p', { y: 18, opacity: 0 }, 0)
    .from('h1', { opacity: 0.15, duration: 0.6 }, 0)
    .from(title.chars, { yPercent: 70, opacity: 0, stagger: 0.035 }, 0.05)
    .from('.welcome a', { opacity: 0 }, 0.55)
}

function moveCampus() {
  // The first load raises the scenery with yPercent. Scrolling uses y, so the
  // two never compete for the same value.
  gsap.from(layer('sun'), { yPercent: 75, duration: 2, ease: 'power2.out' })
  gsap.from([layer('hills-far'), layer('hills-near'), layer('city')], {
    yPercent: i => [14, 11, 8][i],
    duration: 1.4,
    ease: 'power3.out',
  })
  gsap.from(layer('birds'), { xPercent: -8, yPercent: 4, opacity: 0, duration: 2.4, ease: 'power1.out' })

  const stage = document.querySelector<HTMLElement>('.stage')!
  const scroll = gsap.timeline({
    defaults: { ease: 'none', duration: 1 },
    scrollTrigger: {
      trigger: 'header',
      start: 'top top',
      end: 'bottom top',
      scrub: 0.4,
      invalidateOnRefresh: true,
    },
  })
  for (const [name, depth] of Object.entries(depths)) {
    scroll.to(layer(name), { y: () => stage.offsetHeight * depth }, 0)
  }
  scroll
    .to(layer('birds'), { x: () => stage.offsetWidth * 0.06, y: () => stage.offsetHeight * -0.05 }, 0)
    // Exactly one repeat of the woven pattern.
    .to('.textile', { xPercent: -19.463 }, 0)
    .to('.welcome', { y: 60, opacity: 0, duration: 0.55 }, 0.1)
}

function raisePoles() {
  gsap.from('.poles', {
    y: 14,
    ease: 'none',
    scrollTrigger: { trigger: '.directory', start: 'top bottom', end: 'clamp(top 35%)', scrub: 0.4 },
  })
}

function revealRows() {
  // Prompts type themselves out. The negative inset keeps the guide tick visible.
  for (const label of document.querySelectorAll('.label')) {
    gsap.fromTo(label, { clipPath: 'inset(0 100% 0 -6vw)' }, {
      clipPath: 'inset(0 0% 0 -6vw)',
      duration: 0.7 * pace(label),
      ease: `steps(${label.textContent!.length})`,
      clearProps: 'clipPath',
      scrollTrigger: onEnter(label),
    })
  }

  for (const row of document.querySelectorAll('h3, .links, .pages li, .shortcuts, #entropy h2, #entropy strong, footer a, address')) {
    gsap.from(row, {
      opacity: 0,
      y: row.matches('a, .links, .pages li, .shortcuts') ? 0 : 32,
      ease: 'power3.out',
      duration: 0.8 * pace(row),
      clearProps: 'opacity,transform',
      scrollTrigger: onEnter(row),
    })
  }

  for (const list of document.querySelectorAll('#entropy ul, .directory ul, footer dl')) {
    gsap.from(list.children, {
      x: list.querySelector('a') ? 0 : -18,
      opacity: 0,
      duration: 0.6,
      stagger: 0.07,
      ease: 'power2.out',
      clearProps: 'opacity,transform',
      scrollTrigger: onEnter(list),
    })
  }

  for (const article of document.querySelectorAll('article')) {
    gsap.fromTo(article, { '--rule-scale': 0 }, {
      '--rule-scale': 1,
      ease: 'none',
      scrollTrigger: { trigger: article, start: 'top 100%', end: () => restLine(article), scrub: 0.15 },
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
    opacity: 0,
    y: heading ? '0.9em' : '0.8em',
    stagger: { amount: (heading ? 0.45 : 0.55) * pace(element) },
    duration: 0.7 * pace(element),
    ease: 'power3.out',
    scrollTrigger: onEnter(element),
  })
}

// Layout position in the page, ignoring any transform in progress.
function pagePosition(element: HTMLElement) {
  let x = 0
  let y = 0
  for (let node: Element | null = element; node instanceof HTMLElement; node = node.offsetParent) {
    x += node.offsetLeft
    y += node.offsetTop
  }
  return { x, y }
}

function splitGlyphs(art: Element) {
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
  return { glyphs, restore: () => { art.textContent = original } }
}

// Characters leave the source text, change on the way and settle as the target.
// A single source element drops each character straight down its own column.
function flowText(source: HTMLElement[] | HTMLElement, target: HTMLSpanElement[], trigger: Element) {
  const count = target.length
  const falling = !Array.isArray(source)
  // Phones stack the drawings, so characters pass behind the text and dim more.
  const fade = !falling && window.innerWidth <= 896 ? 0.75 : 0.45
  const paths = target.map((glyph, i) => {
    const from = falling ? source : source[Math.floor((i / count) * source.length)]
    return {
      glyph,
      from,
      before: falling ? glyph.textContent! : from.textContent!,
      after: glyph.textContent!,
      delay: 0.4 * (i / count) + gsap.utils.random(0, 0.12),
      sway: falling ? 0 : gsap.utils.random(-26, 26),
      spin: falling ? gsap.utils.random(-12, 12) : gsap.utils.random(-50, 50),
      x: 0,
      y: 0,
    }
  })

  function measure() {
    for (const path of paths) {
      const start = pagePosition(path.from)
      const end = pagePosition(path.glyph)
      path.x = falling ? 0 : start.x - end.x
      path.y = start.y - end.y
    }
  }

  const flow = { progress: 0 }
  function render() {
    for (const { glyph, before, after, delay, sway, spin, x, y } of paths) {
      const time = gsap.utils.clamp(0, 1, (flow.progress - delay) / 0.48)
      const eased = time * time * (3 - 2 * time)
      const arc = Math.sin(Math.PI * eased)
      const char = eased < 0.5 ? before : after
      if (glyph.textContent !== char) glyph.textContent = char
      glyph.classList.toggle('flowing', time < 1)
      glyph.style.opacity = time === 1 ? '' : String(Math.min(1, time * 10) * (1 - fade * arc))
      glyph.style.transform = time === 1 ? '' :
        `translate(${x * (1 - eased) + sway * arc}px, ${y * (1 - eased)}px) rotate(${spin * arc}deg)`
    }
  }

  measure()
  render()
  gsap.to(flow, {
    progress: 1,
    ease: 'none',
    onUpdate: render,
    scrollTrigger: {
      trigger,
      start: 'top 100%',
      end: () => restLine(trigger),
      scrub: 0.15,
      onRefresh: () => { measure(); render() },
    },
  })
}

function flowArtwork() {
  const heading = document.querySelectorAll<HTMLElement>('#clubs h2 span')
  // SplitText nests letters inside words. Only the letters hold a position.
  let source = Array.from(heading).filter(span => !span.childElementCount)
  const restore: (() => void)[] = []

  // The heading becomes the first drawing and each drawing becomes the next.
  for (const art of document.querySelectorAll('article pre')) {
    const split = splitGlyphs(art)
    flowText(source, split.glyphs, art)
    restore.push(split.restore)
    source = split.glyphs
  }

  // The word entropy sheds its own decaying copies, one line at a time.
  const decay = document.querySelector('#entropy h2 > span')!
  const letters = splitGlyphs(decay)
  flowText(decay.parentElement!, letters.glyphs, decay)
  restore.push(letters.restore)
  return () => restore.forEach(run => run())
}

function holdClubReveals() {
  const clubs = document.querySelector('#clubs')!
  const reveals = ScrollTrigger.getAll().filter(({ trigger }) => trigger && clubs.contains(trigger))
  let held: ScrollTrigger[] = []
  let destination: HTMLElement | null = null
  let previousY = window.scrollY

  function resume() {
    for (const trigger of held) {
      trigger.animation?.totalProgress(0).pause()
      trigger.enable()
    }
    held = []
    destination = null
  }

  function onScroll() {
    const y = window.scrollY
    if (destination && y < previousY && destination.getBoundingClientRect().top >= window.innerHeight) resume()
    previousY = y
  }

  window.addEventListener('scroll', onScroll, { passive: true })
  return {
    reveal(target: HTMLElement) {
      resume()
      destination = target
      previousY = window.scrollY
      held = reveals.filter(({ trigger }) => trigger &&
        (target.contains(trigger) || (target.compareDocumentPosition(trigger) & Node.DOCUMENT_POSITION_FOLLOWING)))
      for (const trigger of held) {
        trigger.disable(false)
        trigger.animation?.totalProgress(1).pause()
      }
    },
    dispose() {
      window.removeEventListener('scroll', onScroll)
    },
  }
}

function animateSectionLinks(revealClubJump: (target: HTMLElement) => void) {
  const root = document.documentElement
  let timeout = 0
  let repeatedJump = 0
  let destination: HTMLElement | null = null

  function resetScroll() {
    window.clearTimeout(timeout)
    window.cancelAnimationFrame(repeatedJump)
    root.classList.remove('campus-scroll')
    destination?.style.removeProperty('scroll-margin-top')
    destination = null
  }

  function onClick(event: Event) {
    if (!(event instanceof MouseEvent) || !(event.target instanceof Element) ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]')
    if (!link || event.defaultPrevented) return
    const target = document.getElementById(link.hash.slice(1))
    if (!target) return
    const isClubJump = target.matches('#clubs, #clubs > article')
    const content = target.id === 'main' && link.matches('.welcome a') ? target.querySelector('.intro') :
      isClubJump ? (target.id === 'clubs' ? target : target.querySelector(':scope > div')) : null
    if (!content) return

    resetScroll()
    const bounds = content.getBoundingClientRect()
    const centerOffset = Math.max(0, (root.clientHeight - bounds.height) / 2)
    const contentOffset = bounds.top - target.getBoundingClientRect().top
    // Keep native fragment history and focus while positioning the actual copy.
    destination = target
    target.style.scrollMarginTop = `${centerOffset - contentOffset}px`
    root.classList.add('campus-scroll')
    timeout = window.setTimeout(resetScroll, 100)
    // Browsers can skip the scroll when the link repeats the current fragment.
    if (window.location.hash === link.hash) {
      repeatedJump = window.requestAnimationFrame(() => target.scrollIntoView())
    }
    if (isClubJump) revealClubJump(target)
  }

  document.addEventListener('click', onClick)
  return () => {
    document.removeEventListener('click', onClick)
    resetScroll()
  }
}

function homepageMotion() {
  const media = gsap.matchMedia()
  let clubReveals: ReturnType<typeof holdClubReveals> | undefined
  const resetSectionLinks = animateSectionLinks(target => clubReveals?.reveal(target))

  media.add('(prefers-reduced-motion: no-preference)', () => {
    revealHeader()
    moveCampus()
    revealRows()
    raisePoles()
    document.querySelectorAll('h2:not(#entropy h2), main p, footer p').forEach(revealText)
    const restoreArtwork = flowArtwork()

    // It fades in place. A link that moves between press and release loses the click.
    gsap.fromTo('.terminal', { '--terminal-opacity': 0.15 }, {
      '--terminal-opacity': 1,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: onEnter(document.querySelector('.terminal')!, 0.88),
    })

    for (const section of document.querySelectorAll('main > *, footer')) {
      gsap.fromTo(section, { '--guide-opacity': 0.55 }, {
        '--guide-opacity': 1,
        ease: 'none',
        scrollTrigger: { trigger: section, start: 'top bottom', end: 'clamp(top 60%)', scrub: true },
      })
    }
    const reveals = holdClubReveals()
    clubReveals = reveals
    // Late fonts change text heights, which moves every trigger below them.
    let active = true
    document.fonts.ready.then(() => { if (active) ScrollTrigger.refresh() })
    return () => {
      active = false
      reveals.dispose()
      clubReveals = undefined
      restoreArtwork()
    }
  })

  return () => {
    resetSectionLinks()
    media.revert()
  }
}

export function HomepageMotion() {
  useLayoutEffect(homepageMotion, [])
  return null
}
