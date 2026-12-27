import { expect, test, type Page } from '@playwright/test'

const clubs = [
  { id: 'programming', title: 'Programming Club', next: 'mavericks', external: 'https://www.iiitg.ac.in/programming-club.html' },
  { id: 'mavericks', title: 'Mavericks', next: 'technocrats', external: 'https://www.iiitg.ac.in/mavericks-the-machine-learning-society.html' },
  { id: 'technocrats', title: 'Technocrats', next: 'gdg', external: 'https://www.iiitg.ac.in/techno-crats.html' },
  { id: 'gdg', title: 'GDG on Campus', next: 'programming', external: 'https://gdg.community.dev/gdg-on-campus-indian-institute-of-information-technology-guwahati-india/' },
]

const heading = (page: Page, name: string) => page.getByRole('heading', { level: 1, name })

test('every club opens from the homepage and the terminal', async ({ page }) => {
  for (const { id, title } of clubs) {
    await page.goto('/')
    await page.locator(`article#${id} .enter`).click()
    await expect(page).toHaveURL('/' + id)
    await expect(heading(page, title)).toBeVisible()
  }
  await page.goto('/')
  await page.getByRole('button', { name: 'cat gdg' }).click()
  await page.getByRole('log').getByRole('link', { name: 'open gdg/' }).click()
  await expect(page).toHaveURL('/gdg')
})

test('the wire runs through all four clubs and back to the board', async ({ page }) => {
  await page.goto('/programming')
  for (const { id, title, next } of clubs) {
    await expect(heading(page, title)).toBeVisible()
    const wire = page.getByRole('navigation', { name: 'Clubs' })
    await expect(wire.getByRole('link')).toHaveCount(4)
    await expect(wire.locator('[aria-current="page"]')).toHaveAttribute('href', '/' + id)
    await page.getByRole('link', { name: /next on the wire/ }).click()
    await expect(page).toHaveURL('/' + next)
  }
  await page.getByRole('link', { name: /back to the Technical Board/ }).click()
  await expect(page).toHaveURL('/#programming')
  await expect(page.locator('article#programming')).toBeInViewport()
})

test('the signal moves between pages as a view transition', async ({ page }) => {
  await page.addInitScript(() => {
    // Under load the browser occasionally skips the transition. Keep what the old page saw.
    addEventListener('pageswap', event => {
      const { viewTransition } = event as PageSwapEvent
      sessionStorage.left = `offered ${Boolean(viewTransition)}, ${document.visibilityState}, at ${Math.round(performance.now())}ms`
      viewTransition?.ready.catch(error => { sessionStorage.left += ', ' + error })
    })
    addEventListener('pagereveal', event => {
      const { viewTransition } = event as PageRevealEvent
      const report = (text: string) => { document.documentElement.dataset.transition = text }
      if (!viewTransition) return report('none, old page: ' + sessionStorage.left)
      viewTransition.ready.then(() => {
        const groups = document.getAnimations().map(animation => (animation.effect as KeyframeEffect).pseudoElement)
        report(groups.join(' '))
      }, error => report(String(error)))
    })
  })
  const seen = () => page.locator('html').getAttribute('data-transition')
  await page.goto('/')
  await page.locator('article#mavericks .enter').click()
  await expect(page).toHaveURL('/mavericks')
  await expect.poll(seen).toContain('::view-transition-group(signal)')
  await page.getByRole('link', { name: /next on the wire/ }).click()
  await expect(page).toHaveURL('/technocrats')
  await expect.poll(seen).toContain('::view-transition-group(signal)')
})

for (const { id, title, external } of clubs) {
  test.describe(id, () => {
    test('sections, contact details and pending facts are present', async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', error => errors.push(error.message))
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
      await page.goto('/' + id)
      await expect(page).toHaveTitle(/IIIT Guwahati/)
      await expect(page.locator(`#join a[href="${external}"]`)).toBeVisible()
      await expect(page.locator('main')).toContainText('To be announced')
      expect(await page.locator('body').innerText()).not.toMatch(/\[[A-Z ,]+\]/)
      for (const link of await page.getByRole('navigation', { name: 'Main' }).locator('a[href^="#"]').all()) {
        await link.click()
        await expect(page.locator((await link.getAttribute('href'))!)).toBeInViewport()
      }
      expect(errors).toEqual([])
    })

    test('skip link is first and reaches the content', async ({ page }) => {
      await page.goto('/' + id)
      await page.keyboard.press('Tab')
      await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(`/${id}#main`)
    })

    test('scroll motion runs and settles', async ({ page }) => {
      await page.goto('/' + id)
      const band = page.locator(id === 'programming' ? '.gamosa pre' : id === 'gdg' ? '.plug' : '.woven')
      const style = () => band.evaluate(el => getComputedStyle(el).clipPath + getComputedStyle(el).transform)
      const start = await style()
      await band.evaluate(el => window.scrollBy(0, el.getBoundingClientRect().top - innerHeight * 0.75))
      await expect.poll(style).not.toBe(start)
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
      await expect(page.locator('.wire')).toHaveClass(/live/)
      const hidden = () => page.locator('.wire, main').evaluateAll(roots => roots.flatMap(root =>
        [...root.querySelectorAll('h2, h3, p, a, li, dt, dd, h2 span')])
        .filter(el => getComputedStyle(el).opacity !== '1' || /[1-9]\d*(\.\d+)?%/.test(getComputedStyle(el).clipPath)).length)
      await expect.poll(hidden).toBe(0)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0)
      await expect.poll(() => band.evaluate(el => getComputedStyle(el).clipPath + getComputedStyle(el).transform)).toBe('nonenone')
    })

    for (const width of [320, 390, 768, 1440]) {
      test(`fits at ${width}px`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await page.setViewportSize({ width, height: 850 })
        await page.goto('/' + id)
        await page.evaluate(() => document.fonts.ready)
        const overflowing = await page.locator('html, h1, h2, h3, p, a, button, input, li, dd').evaluateAll(elements =>
          elements.filter(el => !el.matches('.skip') && (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline' && !el.matches('.line-in') ||
            el.getBoundingClientRect().right > innerWidth + 1 || el.getBoundingClientRect().left < -1))
            .map(el => `${el.tagName} ${el.textContent!.slice(0, 30)}`))
        expect(overflowing).toEqual([])
        if (width < 768) for (const link of await page.locator('nav a, button, #join a').all()) {
          expect((await link.boundingBox())!.height, await link.innerText()).toBeGreaterThanOrEqual(43.5)
        }
      })
    }
  })
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('club pages stay readable and connected', async ({ page }) => {
    for (const { id, title, next } of clubs) {
      await page.goto('/' + id)
      await expect(heading(page, title)).toBeVisible()
      await expect(page.locator('.next')).toHaveAttribute('href', '/' + next)
    }
  })
})

test('the judge accepts, rejects and explains formulas', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/programming')
  const input = page.getByLabel('creases(k) =')
  const log = page.getByRole('log')
  for (const [formula, result] of [
    ['2^k - 1', 'ACCEPTED'],
    ['2^k', 'Expected 1, got 2.'],
    ['k^2', 'WRONG ANSWER ON TEST 2'],
    ['2^(k', 'the formula ends too early'],
    ['<b>1</b>', 'unexpected "<"'],
  ]) {
    await input.fill(formula)
    await input.press('Enter')
    await expect(log).toContainText(result)
  }
  await expect(log.locator('b')).toHaveCount(0)
})

test('a submission interrupts the printing example', async ({ page }) => {
  await page.goto('/programming')
  const log = page.getByRole('log')
  await page.locator('.sheet').evaluate(sheet => Promise.all(sheet.getAnimations().map(({ finished }) => finished)))
  await log.scrollIntoViewIfNeeded()
  await expect(log).toHaveAttribute('aria-busy', 'true')
  await expect(page.locator('.busy')).toBeVisible()
  await page.getByLabel('creases(k) =').fill('2^k-1')
  await page.keyboard.press('Enter')
  await expect(log).toContainText('ACCEPTED')
  await expect(log).toHaveAttribute('aria-busy', 'false')
})

test('the robot can be built and taken apart', async ({ page }) => {
  await page.goto('/technocrats')
  const status = page.getByRole('status')
  await expect(status).toHaveText('2 of 7 parts fitted.')
  await page.getByRole('button', { name: /Head/ }).press('Enter')
  await expect(status).toHaveText('3 of 7 parts fitted.')
  await page.locator('[data-part="A"]').click()
  await expect(status).toHaveText('2 of 7 parts fitted.')
  await page.getByRole('button', { name: 'Build the rest' }).click()
  await expect(status).toContainText('It’s awake')
  await expect(page.locator('.eyes')).toBeVisible()
  await page.getByRole('button', { name: 'Take it apart' }).click()
  await expect(status).toHaveText('All seven parts are on the frame.')
})

test('marbles roll from wherever the map is pressed', async ({ page }) => {
  await page.goto('/mavericks')
  const status = page.getByRole('status')
  await expect(status).toContainText('Rolling')
  await expect(status).toContainText('Settled in the Global Minimum', { timeout: 15000 })
  const map = page.getByRole('img', { name: /contour map/ })
  const box = (await map.boundingBox())!
  await map.click({ position: { x: box.width * 420 / 1440, y: box.height * 260 / 820 } })
  await expect(status).toContainText('Settled in the Local Minimum', { timeout: 15000 })
  await page.getByLabel('Learning rate').fill('100')
  await expect(page.getByText('reckless')).toBeVisible()
  await page.getByRole('button', { name: 'Roll again from here' }).click()
  await expect(status).toContainText(/Rolled off|Still moving/, { timeout: 15000 })
})

test('the switchboard connects each line', async ({ page }) => {
  await page.goto('/gdg')
  for (const [name, title] of [['The cloud', 'Google Cloud Quiz'], ['GitHub', 'Mastering GitHub Basics'], ['The shell', 'From Boot to Shell']]) {
    const button = page.getByRole('button', { name })
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('status')).toContainText(title)
  }
})
