import { expect, test } from '@playwright/test'

const pages = [
  ['entropy', 'Entropy'], ['events', 'stay tuned'], ['projects', 'the lights are still on'],
  ['team', 'who’s on the wire'], ['resources', 'take what you need'],
  ['writeups', 'hung out to read'],
] as const

test('the homepage opens every board page', async ({ page }) => {
  for (const [id, title] of pages) {
    await page.goto('/')
    await page.locator('.intro').getByRole('link', { name: id === 'writeups' ? 'write-ups' : id }).click()
    await expect(page).toHaveURL('/' + id)
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
  }
})

test('the basement door opens on scroll and stands open without motion', async ({ page }) => {
  const leaf = page.locator('.leaf')
  const knob = page.locator('.knob')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/projects')
  const open = await leaf.getAttribute('points')
  const openKnob = await knob.getAttribute('cx')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/projects')
  await expect(leaf).toHaveAttribute('points', '133,3 287,3 287,270 133,270')
  await expect(knob).toHaveAttribute('cx', '268')
  await page.locator('.door').evaluate(el => el.scrollIntoView({ block: 'center' }))
  await expect(page.getByRole('link', { name: 'send in a project' })).toBeInViewport()
  const points = async () => (await leaf.getAttribute('points'))!.split(/[ ,]+/).map(Number)
  await expect.poll(points).toEqual(open!.split(/[ ,]+/).map(Number))
  expect((await points()).slice(0, 2)).toEqual([133, 3])
  await expect(knob).toHaveAttribute('cx', openKnob!)
})

test('no page has an email address, and forms say when they cannot send', async ({ page }) => {
  for (const path of ['', 'programming', 'mavericks', 'technocrats', 'gdg', ...pages.map(([id]) => id)]) {
    await page.goto('/' + path)
    await expect(page.locator('a[href^="mailto:"]'), path).toHaveCount(0)
    await expect(page.locator('body'), path).not.toContainText('@iiitg.ac.in')
  }
  for (const [path, name] of [['/team', 'send the letter'], ['/writeups', 'send it to the editors']]) {
    await page.goto(path)
    await expect(page.getByRole('button', { name })).toBeDisabled()
    await expect(page.getByText('Sending is off here')).toBeVisible()
  }
  await expect(page.getByRole('heading', { name: 'The wire is empty' })).toBeVisible()
})

test('links to the letter fill in who and what it is for', async ({ page }) => {
  await page.goto('/mavericks')
  await page.locator('#join').getByRole('link', { name: 'Write to us' }).click()
  await expect(page.getByRole('radio', { name: 'Mavericks' })).toBeChecked()
  await expect(page.getByLabel('What it’s about')).toHaveValue('Joining a club')
  await page.goto('/team?to=Someone+made+up&about=%3Cscript%3E')
  await expect(page.getByRole('radio', { name: 'Anyone kind' })).toBeChecked()
})

test('the terminal opens board pages', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Terminal command').fill('team')
  await page.getByLabel('Terminal command').press('Enter')
  await page.getByRole('link', { name: 'open team/' }).click()
  await expect(page).toHaveURL('/team')
})

test('entropy falls apart and can be restored', async ({ page }) => {
  await page.goto('/entropy')
  const drawing = page.locator('h1 path')
  await page.getByRole('button', { name: 'let it all go' }).click()
  await expect(page.locator('output')).toHaveText('100%, heat death')
  const gone = await drawing.getAttribute('d')
  await page.getByRole('button', { name: 'restore order' }).click()
  await expect(page.locator('output')).toHaveText('0%, perfect order')
  expect(await drawing.getAttribute('d')).not.toBe(gone)
  await page.getByLabel('Workshops fader').fill('70')
  await expect(page.locator('output')).toHaveText('10%, mostly under control')
})

test('the entropy word is drawn at a readable size', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/entropy')
  const box = await page.locator('h1 path').boundingBox()
  expect(box!.width).toBeGreaterThan(800)
  expect(box!.height).toBeGreaterThan(150)
})

test('the television tunes months and finds the next signal', async ({ page }) => {
  await page.goto('/events')
  const screen = page.getByRole('status')
  await expect(screen).toContainText('From Boot to Shell')
  await page.getByRole('button', { name: 'Next channel' }).click()
  await expect(screen).toContainText('Nothing on this month.')
  await page.getByRole('button', { name: 'find a signal' }).click()
  await expect(screen).toContainText('TechSprint Hackathon')
  await page.getByRole('button', { name: 'May, 1 event' }).click()
  await expect(screen).toContainText('Google Cloud Quiz')
  await expect(page.locator('#log li')).toHaveCount(4)
})

test('project lights switch by floor and all at once', async ({ page }) => {
  await page.goto('/projects')
  const floors = page.locator('.floor')
  await page.locator('#floor-2').getByRole('switch').click()
  await expect(page.locator('#floor-2')).toHaveAttribute('data-lit', 'off')
  await page.getByRole('button', { name: 'lights out' }).click()
  await expect(floors.and(page.locator('[data-lit="off"]'))).toHaveCount(4)
  await page.getByRole('button', { name: 'lights on', exact: true }).click()
  await expect(floors.and(page.locator('[data-lit="on"]'))).toHaveCount(4)
})

test('the eye follows the pointer and letters are addressed', async ({ page }) => {
  await page.goto('/team')
  const iris = page.locator('.iris')
  const lookFrom = async (x: number, y: number) => {
    await page.mouse.move(x, y)
    await page.waitForTimeout(50)
    return (await iris.boundingBox())!.x
  }
  // Moves are repeated because the first ones can arrive before the page is ready.
  await expect(async () => {
    expect(await lookFrom(1270, 700) - await lookFrom(10, 10)).toBeGreaterThan(20)
  }).toPass()
  await expect(page.locator('.camera')).toHaveCount(10)
  await page.getByRole('radio', { name: 'Mavericks' }).check()
  await expect(page.getByPlaceholder('Hello. My loss went up.')).toBeVisible()
})

test('the machine vends, surprises and searches its stock', async ({ page }) => {
  await page.goto('/resources')
  const hatch = page.locator('.hatch [role="status"]')
  await page.getByRole('button', { name: /^A3, Codeforces/ }).click()
  await expect(hatch.getByRole('link', { name: 'open codeforces.com' })).toBeVisible()
  await page.getByRole('button', { name: 'surprise me' }).click()
  await expect(hatch).not.toContainText('Codeforces')
  await page.getByRole('button', { name: /^E1, Workshop slides/ }).click()
  await expect(hatch).toContainText('Link coming soon')
  const stock = page.locator('.aisles li')
  await expect(stock).toHaveCount(20)
  await page.getByLabel('~ $ grep').fill('robots')
  await expect(stock).toHaveCount(4)
  await page.getByRole('button', { name: 'start here', exact: true }).click()
  await expect(stock).toHaveCount(2)
  await page.getByLabel('~ $ grep').fill('zzz')
  await expect(page.getByText('Nothing by that name.')).toBeVisible()
})

test('each club and its resources link to each other', async ({ page }) => {
  for (const [id, item] of [['programming', 'USACO Guide'], ['technocrats', 'Tinkercad Circuits'], ['mavericks', 'Kaggle Learn'], ['gdg', 'Learn Git Branching']]) {
    await page.goto('/' + id)
    await expect(page.getByRole('link', { name: 'Resources', exact: true }).first()).toHaveAttribute('href', '/resources#' + id)
    await page.locator('.ways a').last().click()
    await expect(page.locator('.hatch [role="status"]')).toContainText(item)
    const group = page.locator('#' + id)
    await expect(group.getByRole('heading')).toBeInViewport()
    await expect(group.locator('.back')).toHaveAttribute('href', '/' + id)
  }
})

test('a link to a group lifts the search that hides it', async ({ page }) => {
  await page.goto('/resources')
  await page.getByLabel('~ $ grep').fill('robots')
  await expect(page.locator('#gdg li')).toHaveCount(0)
  await page.locator('.shelf').getByRole('link', { name: 'GDG on Campus' }).click()
  await expect(page.locator('#gdg li')).toHaveCount(5)
  await expect(page.locator('#gdg').getByRole('heading')).toBeInViewport()
})

test('every resource group has a described picture, and no page starts below the top', async ({ page }) => {
  await page.goto('/resources')
  await expect(page.locator('.aisle').getByRole('img')).toHaveCount(5)
  for (const [id] of pages) {
    await page.goto('/' + id)
    expect(await page.locator('#main').evaluate(el => el.getBoundingClientRect().top + scrollY), id).toBe(0)
  }
})

test('resources arrive down the wire once and can be used at once', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 700 })
  await page.goto('/resources')
  const group = page.locator('#technocrats')
  const rows = () => group.locator('li').evaluateAll(all => all.map(row => getComputedStyle(row).opacity))
  await expect.poll(rows).toEqual(['0', '0', '0', '0'])
  await expect(group.getByRole('link', { name: 'Tinkercad Circuits' })).toHaveAccessibleName('Tinkercad Circuits')
  const height = (await group.boundingBox())!.height
  await group.scrollIntoViewIfNeeded()
  await group.getByRole('link', { name: 'Tinkercad Circuits' }).click({ trial: true })
  await expect(group.locator('.rain')).toBeAttached()
  await expect.poll(rows).toEqual(['1', '1', '1', '1'])
  await expect(group.locator('.rain')).toHaveCount(0)
  expect((await group.boundingBox())!.height).toBe(height)
})

for (const width of [320, 390, 768, 1440]) {
  test(`board pages fit a ${width}px screen`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    for (const [id] of pages) {
      await page.goto('/' + id)
      const wide = await page.locator('html, h1, h2, h3, .button, .item, .camera, .set, .machine').evaluateAll(elements =>
        elements.filter(({ scrollWidth, clientWidth }) => scrollWidth > clientWidth + 1).map(({ outerHTML }) => outerHTML.slice(0, 80)))
      expect(wide, id).toEqual([])
    }
  })
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('board pages show their content', async ({ page }) => {
    for (const [id, title] of pages) {
      await page.goto('/' + id)
      await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
    }
    await page.goto('/resources')
    await expect(page.locator('.aisles li')).toHaveCount(20)
  })
})
