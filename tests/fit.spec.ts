import { expect, test } from '@playwright/test'

// Sections are as tall as their content. Drawings listed under "scaled" shrink
// to stay inside short windows, so only a limit applies to them.
const pages: Record<string, { fixed: string[], scaled: string[] }> = {
  '/': { fixed: ['.intro', '#clubs', '#entropy', '#gymkhana', '#contact'], scaled: ['.campus'] },
  '/programming': { fixed: ['.printer', '.paper > header', '#compiler', '#jobs', '#queue', '#join', '.wire'], scaled: [] },
  '/technocrats': { fixed: ['.technocrats > header', '#steps', '.cautions', '#box', '#join', '.wire'], scaled: ['#kit'] },
  '/mavericks': { fixed: ['.marble-controls', '#key', '#route', '#join', '.wire'], scaled: ['#map'] },
  '/gdg': { fixed: ['.gdg > header', '#directory', '#join', '.wire'], scaled: ['#exchange'] },
  '/entropy': { fixed: ['#hours', '.wire'], scaled: ['.hero', '#activities', '#next'] },
  '/events': { fixed: ['.schedule', '#join', '.wire'], scaled: ['.hero'] },
  '/projects': { fixed: ['.hero', '#floor-4', '#floor-3', '#floor-2', '#floor-1', '#join', '.wire'], scaled: [] },
  '/team': { fixed: ['#people', '#join', '.wire'], scaled: ['.hero'] },
  '/writeups': { fixed: ['#sheets', '#join', '.wire'], scaled: ['.hero'] },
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
    for (const path of ['/programming', '/gdg', '/entropy', '/team', '/resources']) {
      await page.goto(path)
      await page.evaluate(() => document.fonts.ready)
      const { drawing, links, poles, labels, names, tips } = await page.locator('.wire nav').evaluate(nav => {
        const box = (el: Element) => { const { left, right, top, bottom } = el.getBoundingClientRect(); return { left, right, top, bottom } }
        const all = (selector: string) => [...nav.querySelectorAll(selector)].map(box)
        return { drawing: box(nav.querySelector('svg')!), links: all('.node'), poles: all('use'), labels: all('li a > span:last-child'),
          names: [...nav.querySelectorAll('li')].map(el => el.textContent!),
          // How far the outlined corner rises above the box around the turned square.
          tips: [...nav.querySelectorAll('.node')].map(el => { const s = getComputedStyle(el); return (parseFloat(s.outlineWidth) + parseFloat(s.outlineOffset)) * Math.SQRT2 }) }
      })
      expect(poles).toHaveLength(9)
      labels.forEach((label, i) => {
        // The top corner touches the foot of the pole, and the pole stops there.
        const gap = links[i].top - tips[i] - drawing.bottom
        expect(gap).toBeLessThanOrEqual(0)
        expect(gap).toBeGreaterThan(-2)
        expect(label.top).toBeGreaterThan(links[i].bottom)
        expect(Math.abs((poles[i].left + poles[i].right) / 2 - (links[i].left + links[i].right) / 2)).toBeLessThan(1.5)
        // Only "GDG on Campus" has a space to wrap at.
        if (!names[i].includes(' ')) expect(label.bottom - label.top).toBeLessThan(36)
        if (i) expect(label.left).toBeGreaterThan(labels[i - 1].right)
      })
    }
  }
})

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`every wire diamond is a link and signals pass behind poles at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    for (const path of Object.keys(pages)) {
      await page.goto(path)
      const { loose, over } = await page.evaluate(() => ({
        loose: [...document.querySelectorAll('.node')].filter(node => !node.closest('a[href]')).length,
        // A pole is a filled shape or mast later in the same drawing.
        over: [...document.querySelectorAll('.pulse')].filter(pulse => {
          const poles = pulse.closest('svg')!.querySelectorAll('.post, use')
          return [...poles].some(pole => pulse.compareDocumentPosition(pole) & Node.DOCUMENT_POSITION_PRECEDING)
        }).length,
      }))
      expect(loose, path).toBe(0)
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

// What common screens leave for the page: laptops at 100% to 200% scaling, large
// monitors, tablets and phones.
const windows = [
  [1920, 950], [1536, 730], [1456, 757], [1365, 709], [1280, 620], [1097, 530], [1024, 640], [960, 470], [911, 420],
  [2560, 1300], [2048, 1010], [3440, 1300], [1024, 768], [1024, 1366], [768, 1024], [844, 390], [430, 932], [390, 844], [320, 568],
]
for (const path of ['/events', '/resources']) {
  test(`${path} keeps its drawing clear of the words at every screen scale`, async ({ page }) => {
    test.setTimeout(90_000)
    await page.goto(path)
    await page.evaluate(() => document.fonts.ready)
    for (const [width, height] of windows) {
      await page.setViewportSize({ width, height })
      const wrong = await page.evaluate(() => {
        const wrong = new Set<string>()
        const hero = document.querySelector('.hero')!
        const box = (el: Element) => el.getBoundingClientRect()
        const inside = (x: number, y: number, r: DOMRect, room = 0) => x > r.left - room && x < r.right + room && y > r.top - room && y < r.bottom + room
        const words: [string, DOMRect][] = []
        for (const el of document.querySelectorAll('.masthead a, .pitch :is(h1, p, li, .button)')) {
          const range = document.createRange()
          range.selectNodeContents(el)
          const rects = el.matches('.button') ? [box(el)] : [...range.getClientRects()]
          rects.forEach(rect => words.push([el.textContent!, rect]))
        }
        const machine = box(hero.querySelector('.set, .machine')!)
        if (document.documentElement.scrollWidth > innerWidth) wrong.add('page overflows')
        for (const [text, rect] of words) if (rect.left < 0 || rect.right > innerWidth) wrong.add('clipped: ' + text)

        for (const path of hero.querySelectorAll<SVGPathElement>('.stage > svg path, .wires path')) {
          if (!path.getClientRects().length) continue
          const matrix = path.getScreenCTM()!
          if (path.matches('.post')) {
            const back = matrix.inverse()
            for (const [text, r] of words) for (let x = r.left; x <= r.right; x += 4) for (let y = r.top; y <= r.bottom; y += 4)
              if (path.isPointInFill(new DOMPoint(x, y).matrixTransform(back))) wrong.add('pole or roof on: ' + text)
            continue
          }
          const length = path.getTotalLength()
          for (let at = 0; at <= length; at += 4) {
            const { x, y } = path.getPointAtLength(at).matrixTransform(matrix)
            for (const [text, r] of words) if (inside(x, y, r)) wrong.add('wire on: ' + text)
          }
          // A path can hold several wires. Each one ends off screen, at the pole or behind the machine.
          for (const wire of path.getAttribute('d')!.split(/(?=M)/)) {
            const one = document.createElementNS('http://www.w3.org/2000/svg', 'path')
            one.setAttribute('d', wire)
            const { x, y } = one.getPointAtLength(one.getTotalLength()).matrixTransform(matrix)
            const atPole = [...hero.querySelectorAll<SVGPathElement>('.post')].some(post =>
              post.isPointInFill(new DOMPoint(x, y).matrixTransform(post.getScreenCTM()!.inverse())))
            if (x > 0 && x < innerWidth && !atPole && !inside(x, y, machine)) wrong.add('wire ends in mid-air')
          }
        }

        const band = box(hero.querySelector('.band')!)
        for (const el of hero.querySelectorAll('.pitch .button')) if (box(el).bottom > band.top - 12) wrong.add('button touches the band')
        const aerial = hero.querySelector<SVGPathElement>('.aerial path:last-child')
        if (aerial && Math.abs(box(aerial).bottom - machine.top) > 1.5) wrong.add('aerial floats off the set')
        // A long address may only break after a dot.
        const link = hero.querySelector('.item a')
        if (link) {
          const texts = document.createTreeWalker(link, NodeFilter.SHOW_TEXT)
          while (texts.nextNode()) for (const { 0: word, index } of (texts.currentNode as Text).data.matchAll(/[^\s.]+/g)) {
            const range = document.createRange()
            range.setStart(texts.currentNode, index)
            range.setEnd(texts.currentNode, index + word.length)
            if (range.getClientRects().length > 1) wrong.add('broken address: ' + word)
          }
        }
        // No single link left alone on a row of the menu.
        const rows = new Map<number, number>()
        for (const el of document.querySelectorAll('.masthead a:not(.home)')) rows.set(Math.round(box(el).top), (rows.get(Math.round(box(el).top)) ?? 0) + 1)
        if ([...rows.values()].includes(1)) wrong.add('a menu link is alone on its row')
        return [...wrong]
      })
      expect.soft(wrong, `${width} by ${height}`).toEqual([])
    }
  })
}
