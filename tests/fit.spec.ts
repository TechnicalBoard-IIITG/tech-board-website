import { expect, test } from '@playwright/test'

// Sections are as tall as their content. Drawings listed under "scaled" shrink
// to stay inside short windows, so only a limit applies to them.
const pages: Record<string, { fixed: string[], scaled: string[] }> = {
  '/': { fixed: ['.intro', '#clubs', '#entropy', '#gymkhana', '#contact'], scaled: ['.campus'] },
  '/programming': { fixed: ['.printer', '.paper > header', '#problem', '#jobs', '#queue', '#join', '.wire'], scaled: [] },
  '/technocrats': { fixed: ['.technocrats > header', '#steps', '.cautions', '#box', '#join', '.wire'], scaled: ['#kit'] },
  '/mavericks': { fixed: ['.marble-controls', '#key', '#route', '#join', '.wire'], scaled: ['#map'] },
  '/gdg': { fixed: ['.gdg > header', '#directory', '#join', '.wire'], scaled: ['#exchange'] },
  '/entropy': { fixed: ['#hours', '.wire'], scaled: ['.hero', '#activities', '#next'] },
  '/events': { fixed: ['.schedule', '#join', '.wire'], scaled: ['.hero'] },
  '/projects': { fixed: ['.hero', '#floor-4', '#floor-3', '#floor-2', '#floor-1', '#join', '.wire'], scaled: [] },
  '/team': { fixed: ['#people', '#join', '.wire'], scaled: ['.hero'] },
  '/resources': { fixed: ['#join', '.wire'], scaled: ['.hero', '#stock'] },
}

test.use({ reducedMotion: 'reduce' })

for (const [width, height, taller] of [[1440, 900, 1800], [390, 844, 1500]]) {
  test(`a taller window adds no empty space at ${width}px`, async ({ page }) => {
    const wrong: string[] = []
    for (const [path, { fixed, scaled }] of Object.entries(pages)) {
      const sections = [...fixed, ...scaled]
      const measure = async (height: number) => {
        await page.setViewportSize({ width, height })
        await page.goto(path)
        await page.evaluate(() => document.fonts.ready)
        return Promise.all(sections.map(async section => (await page.locator(section).first().boundingBox())!.height))
      }
      const before = await measure(height)
      const after = await measure(taller)
      sections.forEach((section, i) => {
        // A scaled drawing may use the room, but never the whole of a tall window.
        const ok = i < fixed.length ? Math.abs(after[i] - before[i]) <= 2 : after[i] - before[i] < (taller - height) * .45
        if (!ok) wrong.push(`${path} ${section} ${Math.round(before[i])}px to ${Math.round(after[i])}px`)
      })
    }
    expect(wrong).toEqual([])
  })
}

test('club poles keep wires clear of the names at every width', async ({ page }) => {
  for (const width of [320, 390, 820, 1366, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    for (const [path, stops] of [['/programming', 4], ['/gdg', 4], ['/entropy', 5], ['/team', 5], ['/resources', 5]] as const) {
      await page.goto(path)
      await page.evaluate(() => document.fonts.ready)
      const { drawing, links, poles, labels, tips } = await page.locator('.wire nav').evaluate(nav => {
        const box = (el: Element) => { const { left, right, top, bottom } = el.getBoundingClientRect(); return { left, right, top, bottom } }
        const all = (selector: string) => [...nav.querySelectorAll(selector)].map(box)
        return { drawing: box(nav.querySelector('svg')!), links: all('.node'), poles: all('use'), labels: all('li a > span:last-child'),
          // How far the outlined corner rises above the box around the turned square.
          tips: [...nav.querySelectorAll('.node')].map(el => { const s = getComputedStyle(el); return (parseFloat(s.outlineWidth) + parseFloat(s.outlineOffset)) * Math.SQRT2 }) }
      })
      expect(poles).toHaveLength(stops)
      labels.forEach((label, i) => {
        // The top corner touches the foot of the pole, and the pole stops there.
        const gap = links[i].top - tips[i] - drawing.bottom
        expect(gap).toBeLessThanOrEqual(0)
        expect(gap).toBeGreaterThan(-2)
        expect(label.top).toBeGreaterThan(links[i].bottom)
        expect(Math.abs((poles[i].left + poles[i].right) / 2 - (links[i].left + links[i].right) / 2)).toBeLessThan(1.5)
        // Only "GDG on Campus" has a space to wrap at.
        if (stops === 5 || i < 3) expect(label.bottom - label.top).toBeLessThan(36)
        if (i) expect(label.left).toBeGreaterThan(labels[i - 1].right)
      })
      expect(labels.at(-1)!.right).toBeLessThanOrEqual(width)
    }
  }
})

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`diamonds rest on wires and signals pass behind poles at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    for (const path of Object.keys(pages).filter(path => path !== '/')) {
      await page.goto(path)
      const { gaps, over } = await page.evaluate(() => {
        const shown = (el: Element) => el.getClientRects().length > 0
        const nodes = [...document.querySelectorAll('.arrival, .on-wire')].filter(shown)
        const wires = [...document.querySelectorAll<SVGPathElement>('main svg path, header svg path, .hero svg path, .printer svg path, .roof svg path, .wires svg path, .terrain svg path')]
          .filter(el => shown(el) && getComputedStyle(el).fill === 'none' && !el.matches('.pulse'))
        const gaps = nodes.map(node => {
          const { left, top, width, height } = node.getBoundingClientRect()
          let gap = Infinity
          for (const wire of wires) {
            const box = wire.getBoundingClientRect()
            if (box.width < 40 || top > box.bottom + 20 || top < box.top - 40) continue
            const matrix = wire.getScreenCTM()!
            const length = wire.getTotalLength()
            for (let i = 0; i <= 1500; i++) {
              const point = wire.getPointAtLength(length * i / 1500).matrixTransform(matrix)
              gap = Math.min(gap, Math.hypot(point.x - left - width / 2, point.y - top - height / 2))
            }
          }
          return Math.round(gap * 10) / 10
        })
        // A pole is a filled shape or mast later in the same drawing.
        const over = [...document.querySelectorAll('.pulse')].filter(pulse => {
          const drawing = pulse.closest('svg')!
          const poles = drawing.querySelectorAll('.post, use')
          return [...poles].some(pole => pulse.compareDocumentPosition(pole) & Node.DOCUMENT_POSITION_PRECEDING)
        }).length
        return { gaps, over }
      })
      // Team and Resources drop their wires on narrow screens.
      if (width === 1440 || !['/team', '/resources'].includes(path)) expect(gaps.length, path).toBeGreaterThan(0)
      for (const gap of gaps) expect(gap, path).toBeLessThan(1.5)
      expect(over, path).toBe(0)
    }
  })
}

test('dotted headings keep their words whole and lines apart, down to 200% zoom', async ({ page }) => {
  // 720 and 320 CSS pixels are what a 1440 and a 640 pixel window show at 200%.
  for (const width of [320, 390, 720, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const path of ['/', '/entropy', '/events', '/projects', '/team', '/resources', '/gdg']) {
      await page.goto(path)
      await page.evaluate(() => document.fonts.ready)
      const wrong = await page.evaluate(() => {
        const wrong: string[] = []
        if (document.documentElement.scrollWidth > innerWidth) wrong.push('page overflows')
        for (const el of document.querySelectorAll('h1, h2, .month, .number, .sign span:first-child, .next strong')) {
          const { fontFamily, fontSize, letterSpacing, lineHeight, whiteSpace } = getComputedStyle(el)
          if (!fontFamily.includes('Workbench')) continue
          const size = parseFloat(fontSize)
          if (parseFloat(letterSpacing) < size * .09) wrong.push('tight letters: ' + el.textContent)
          // Seven rows above the baseline and two below, plus a clear row between lines.
          if (parseFloat(lineHeight) < size * 1.15 && el.clientHeight > size * 1.6) wrong.push('tight lines: ' + el.textContent)
          if (whiteSpace === 'pre') continue
          const texts = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
          while (texts.nextNode()) {
            const text = texts.currentNode as Text
            for (const { 0: word, index } of text.data.matchAll(/\S+/g)) {
              const range = document.createRange()
              range.setStart(text, index)
              range.setEnd(text, index + word.length)
              const { left, right, height } = range.getBoundingClientRect()
              if (height > size * 1.6 || left < 0 || right > innerWidth) wrong.push('broken or clipped: ' + word)
            }
          }
        }
        return wrong
      })
      expect(wrong, `${path} at ${width}px`).toEqual([])
    }
  }
})
