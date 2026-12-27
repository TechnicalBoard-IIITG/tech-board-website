import { expect, test } from '@playwright/test'

// Each entry fills exactly one screen. Groups are blocks that share it.
const pages: Record<string, string[]> = {
  '/': ['#top', '.intro', '#clubs', '#entropy', '#gymkhana', '#contact'],
  '/programming': ['.printer, .paper > header', '#problem', '#jobs', '#queue', '.gamosa, #join', '.wire'],
  '/technocrats': ['.technocrats > header', '#kit', '#steps, .cautions', '#box', '.gamosa, #join', '.wire'],
  '/mavericks': ['.mavericks > header, #map', '.marble-controls', '#key', '.gamosa, #route', '#join', '.wire'],
  '/gdg': ['.gdg > header', '#exchange', '#directory', '#join', '.wire'],
  '/entropy': ['.hero', '#activities', '#hours', '#next', '.wire'],
  '/events': ['.hero', '.schedule', '#join', '.wire'],
  '/projects': ['.hero', '#floor-4', '#floor-3', '#floor-2', '#floor-1', '.sky + .band, #join', '.wire'],
  '/team': ['.hero', '#people', '#join', '.wire'],
  '/resources': ['.hero', '#stock', '#join', '.wire'],
}

test.use({ reducedMotion: 'reduce' })

for (const [width, height] of [[1920, 1080], [1440, 900], [1366, 768], [1280, 720]]) {
  test(`every section fills one ${width} by ${height} screen`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    const wrong: string[] = []
    for (const [path, sections] of Object.entries(pages)) {
      await page.goto(path)
      await page.evaluate(() => document.fonts.ready)
      for (const section of sections) {
        const total = await page.locator(section).evaluateAll(blocks =>
          blocks.reduce((sum, block) => sum + block.getBoundingClientRect().height, 0))
        expect(total, path + ' ' + section).toBeGreaterThan(0)
        if (Math.abs(total - height) > 2) wrong.push(`${path} ${section} ${Math.round(total)}px`)
      }
    }
    expect(wrong).toEqual([])
  })
}

test('sections start on their own screen on phones', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const short: string[] = []
  for (const [path, sections] of Object.entries(pages)) {
    await page.goto(path)
    await page.evaluate(() => document.fonts.ready)
    for (const section of sections.slice(1)) {
      const total = await page.locator(section).evaluateAll(blocks =>
        blocks.reduce((sum, block) => sum + block.getBoundingClientRect().height, 0))
      if (total < 842) short.push(`${path} ${section} ${Math.round(total)}px`)
    }
  }
  expect(short).toEqual([])
})
