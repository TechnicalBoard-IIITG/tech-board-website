import { expect, test } from '@playwright/test'
import { answer, studentSignIn } from './student'

const places = ['/', '/entropy', '/events', '/projects', '/team', '/resources', '/writeups']

test('student login returns to its page, shows who is in and signs out', async ({ page }) => {
  for (const [path, from] of [['/', 'home'], ['/events', 'events']]) {
    await page.goto(path)
    const login = page.getByRole('link', { name: 'Student login' })
    await expect(login).toHaveAttribute('href', '/api/google?from=' + from)
    const start = await page.request.get((await login.getAttribute('href'))!, { maxRedirects: 0 })
    await page.goto(answer(start.headers().location, 'button', { claims: { name: 'Asha Test' } }))
    await expect(page).toHaveURL(path)
    await expect(login).toHaveCount(0)
    const account = page.locator('.login summary')
    await expect(account).toHaveText('Asha')
    await account.click()
    await expect(page.getByText('Signed in as button@iiitg.ac.in')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('button', { name: 'Sign out' })).toBeHidden()
    await account.click()
    await page.getByRole('button', { name: 'Sign out' }).click()
    await expect(login).toBeVisible()
  }
})

test('a refused login explains itself, and other addresses are never followed', async ({ page, request }) => {
  await page.goto('/events?signin=account')
  await expect(page.locator('.login').getByRole('alert')).toContainText('isn’t an IIITG account')
  await expect(page).toHaveURL('/events')
  for (const from of ['https://example.com', '//example.com', 'admin', 'constructor', '']) {
    const start = await request.get('/api/google?' + new URLSearchParams({ from }), { maxRedirects: 0 })
    const back = await request.get(answer(start.headers().location, 'elsewhere'), { maxRedirects: 0 })
    expect(back.headers().location, from).toBe('/writeups#join')
  }
})

for (const who of ['a visitor', 'a student']) {
  test(`the login has its own space at every width for ${who}`, async ({ page }) => {
    test.setTimeout(90_000)
    if (who === 'a student') await studentSignIn(page.request, 'long', { claims: { name: 'Venkatanarasimharajuvaripeta' } })
    for (const path of places) {
      await page.goto(path)
      await page.evaluate(() => document.fonts.ready)
      for (const width of [320, 390, 480, 600, 768, 880, 900, 960, 1024, 1097, 1280, 1365, 1920]) {
        await page.setViewportSize({ width, height: 800 })
        const wrong = await page.evaluate(() => {
          const wrong: string[] = []
          const mine = document.querySelector('.login > :is(a, details)')!.getBoundingClientRect()
          if (mine.left < 0 || mine.right > innerWidth || document.documentElement.scrollWidth > innerWidth) wrong.push('overflows')
          if (mine.height < 43.5) wrong.push('small target')
          const hits = (r: DOMRect) => r.left < mine.right && r.right > mine.left && r.top < mine.bottom && r.bottom > mine.top
          for (const el of document.querySelectorAll('.masthead nav a, .hero h1, .welcome > *, .connection span')) {
            if (el.checkVisibility() && hits(el.getBoundingClientRect())) wrong.push('over ' + el.textContent)
          }
          const links = [...document.querySelectorAll('.masthead nav a:not(.home)')].map(el => Math.round(el.getBoundingClientRect().top))
          const rows = new Set(links).size
          if (rows > (innerWidth <= 480 ? 2 : 1)) wrong.push('the menu wraps')
          // The page starts below the menu.
          const stage = document.querySelector('.hero h1')
          if (stage && links.length && Math.max(...links) + 44 > stage.getBoundingClientRect().top + 8) wrong.push('menu over the heading')
          return wrong
        })
        expect.soft(wrong, `${path} at ${width}px`).toEqual([])
      }
    }
  })
}
