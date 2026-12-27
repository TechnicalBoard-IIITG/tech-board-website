import { expect, test } from '@playwright/test'

test('the homepage and club pages lead to the catalogue', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'open resources' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Resources' })).toBeVisible()
  await page.goto('/technocrats')
  await page.getByRole('link', { name: 'open resources' }).click()
  await expect(page.getByRole('button', { name: /Technocrats/ })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('heading', { name: 'Arduino Learn' })).toBeInViewport()
})

test('drawers, kinds and search find cards', async ({ page }) => {
  await page.goto('/resources')
  const cards = page.locator('.cards article')
  await expect(cards).toHaveCount(4)
  await page.getByRole('button', { name: /GDG on Campus/ }).click()
  await expect(cards).toHaveCount(5)
  await page.getByRole('button', { name: 'Go further' }).click()
  await expect(cards).toHaveCount(2)
  await expect(page.getByRole('status')).toContainText('2 cards in this drawer, go further')
  await page.getByRole('button', { name: 'All', exact: true }).click()
  await page.getByLabel('Search every drawer').fill('robots')
  await expect(page.getByRole('status')).toContainText('Results for “robots”')
  await expect(cards).toHaveCount(4)
  await page.getByLabel('Search every drawer').fill('zzz')
  await expect(page.getByText('Nothing filed under that yet.')).toBeVisible()
  await page.getByRole('button', { name: /Made here/ }).click()
  await expect(cards.getByText('Link coming soon')).toHaveCount(3)
})

for (const width of [320, 390, 768, 1440]) {
  test(`resources fit a ${width}px screen`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/resources')
    const wide = await page.locator('html, h1, h2, h3, .drawers button, .cards article').evaluateAll(elements =>
      elements.filter(({ scrollWidth, clientWidth }) => scrollWidth > clientWidth + 1).map(({ outerHTML }) => outerHTML.slice(0, 80)))
    expect(wide).toEqual([])
  })
}
