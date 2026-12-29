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
    for (const path of ['/programming', '/gdg', '/team']) {
      await page.goto(path)
      await page.evaluate(() => document.fonts.ready)
      const { drawing, links, poles, labels } = await page.locator('.wire nav').evaluate(nav => {
        const box = (el: Element) => { const { left, right, top, bottom } = el.getBoundingClientRect(); return { left, right, top, bottom } }
        const all = (selector: string) => [...nav.querySelectorAll(selector)].map(box)
        return { drawing: box(nav.querySelector('svg')!), links: all('.node'), poles: all('use'), labels: all('li a > span:last-child') }
      })
      expect(poles).toHaveLength(4)
      labels.forEach((label, i) => {
        expect(links[i].top).toBeGreaterThanOrEqual(drawing.bottom - 1)
        expect(label.top).toBeGreaterThan(links[i].bottom)
        expect(Math.abs((poles[i].left + poles[i].right) / 2 - (links[i].left + links[i].right) / 2)).toBeLessThan(1.5)
        // Only "GDG on Campus" has a space to wrap at.
        if (i < 3) expect(label.bottom - label.top).toBeLessThan(36)
        if (i) expect(label.left).toBeGreaterThan(labels[i - 1].right)
      })
      expect(labels[3].right).toBeLessThanOrEqual(width)
    }
  }
})
