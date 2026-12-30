import { languages } from '../src/compiler/languages'
import { expect, test, type Page } from '@playwright/test'

const clubs = [
  { id: 'programming', title: 'Programming Club', next: 'mavericks', external: 'https://www.iiitg.ac.in/programming-club.html' },
  { id: 'mavericks', title: 'Mavericks', next: 'technocrats', external: 'https://www.iiitg.ac.in/mavericks-the-machine-learning-society.html' },
  { id: 'technocrats', title: 'Technocrats', next: 'gdg', external: 'https://www.iiitg.ac.in/techno-crats.html' },
  { id: 'gdg', title: 'GDG on Campus', next: 'entropy', external: 'https://gdg.community.dev/gdg-on-campus-indian-institute-of-information-technology-guwahati-india/' },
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

const loop = ['programming', 'mavericks', 'technocrats', 'gdg', 'entropy', 'events', 'projects', 'team', 'resources', 'writeups']

for (const width of [1440, 320]) {
  test(`the pole strip is a window on a loop of all ten pages at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const reach = width === 320 ? 1 : 2
    await page.goto('/programming')
    for (const [i, id] of loop.entries()) {
      await expect(page).toHaveURL('/' + id)
      const wire = page.getByRole('navigation', { name: 'Along the wire' })
      const window = Array.from({ length: reach * 2 + 1 }, (_, k) => '/' + loop[(i - reach + k + loop.length) % loop.length])
      // Hidden poles are out of the accessibility tree and the tab order.
      expect(await wire.getByRole('link').evaluateAll(all => all.map(el => el.getAttribute('href')))).toEqual(window)
      await expect(wire.locator('[aria-current="page"]')).toHaveAttribute('href', '/' + id)
      for (const link of await wire.getByRole('link').all()) {
        const { x, width: wide } = (await link.locator('span').last().boundingBox())!
        expect(x).toBeGreaterThan(-1)
        expect(x + wide).toBeLessThan(width + 1)
      }
      const [strip, ...wires] = await wire.evaluate(nav => [nav, ...nav.querySelectorAll('svg > g > path:not(.route, .pulse)')].map(el => {
        const { left, right } = el.getBoundingClientRect()
        return { left, right }
      }))
      expect(wires).toHaveLength(3)
      for (const { left, right } of wires) {
        expect(left).toBeLessThan(strip.left)
        expect(right).toBeGreaterThan(strip.right)
      }
      await page.getByRole('link', { name: /next on the wire/ }).click()
    }
    await expect(page).toHaveURL('/programming')
  })
}

test('the pole strip rolls on from the last page', async ({ page }) => {
  const shift = () => page.locator('.line').evaluate(el => Math.round(new DOMMatrix(getComputedStyle(el).transform).e / el.clientWidth * 9 * 100) / 100)
  await page.goto('/gdg')
  expect(await shift()).toBe(0)
  await page.goto('/entropy')
  expect(await shift()).toBe(1)
  await page.locator('.wire nav').evaluate(el => el.scrollIntoView({ block: 'center' }))
  await expect.poll(shift).toBe(0)
  await expect(page.locator('.line')).not.toHaveClass(/rolling/)
})

test('a club page leads back to its place on the homepage', async ({ page }) => {
  await page.goto('/gdg')
  await page.getByRole('link', { name: /back to the Technical Board/ }).click()
  await expect(page).toHaveURL('/#gdg')
  await expect(page.locator('article#gdg')).toBeInViewport()
})

test('pages push each other along as a view transition', async ({ page }) => {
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
  await expect.poll(seen).toContain('::view-transition-new(root)')
  await page.getByRole('link', { name: /next on the wire/ }).click()
  await expect(page).toHaveURL('/technocrats')
  await expect.poll(seen).toContain('::view-transition-new(root)')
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
        // From the top each time, not from the middle of the last scroll.
        await page.goto('/' + id)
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
          elements.filter(el => !el.matches('.skip') && getComputedStyle(el).visibility === 'visible' && (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline' && !el.matches('.line-in, .switches button') ||
            el.getBoundingClientRect().right > innerWidth + 1 || el.getBoundingClientRect().left < -1))
            .map(el => `${el.tagName} ${el.textContent!.slice(0, 30)}`))
        expect(overflowing).toEqual([])
        if (width < 768) for (const link of await page.locator('nav a, button, #join a').all()) {
          // The board's switches are drawn small. A ::before enlarges what a finger can hit.
          const height = await link.evaluate(el => Math.max(el.getBoundingClientRect().height, parseFloat(getComputedStyle(el, '::before').height) || 0))
          expect(height, await link.innerText()).toBeGreaterThanOrEqual(43.5)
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
      await expect(page.locator('.next').first()).toHaveAttribute('href', '/' + next)
    }
  })
})

test('each language keeps its draft and colors the paper', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/programming')
  const language = page.getByLabel('Language')
  const code = page.getByLabel('Code')
  await code.fill('// mine')
  const seen = new Set<string>()
  for (const { id, starter } of languages) {
    await language.selectOption(id)
    await expect(code).toHaveValue(id === 'cpp' ? '// mine' : starter)
    const { band, tone, paper } = await page.locator('.paper').evaluate(el => {
      const style = getComputedStyle(el)
      return { band: style.getPropertyValue('--band'), tone: style.getPropertyValue('--tone'), paper: style.backgroundImage }
    })
    expect(paper).toContain(band)
    seen.add(band + tone)
  }
  expect(seen.size).toBe(9)
  await language.selectOption('cpp')
  await expect(code).toHaveValue('// mine')
  await page.getByRole('button', { name: 'Start again' }).click()
  await expect(code).toHaveValue(languages[0].starter)
})

test('every language color is easy to read', () => {
  const light = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
    return .2126 * r + .7152 * g + .0722 * b
  }
  const contrast = (a: string, b: string) => {
    const [low, high] = [light(a), light(b)].sort((x, y) => x - y)
    return (high + .05) / (low + .05)
  }
  for (const { name, band, tone } of languages) {
    // Tone on both papers and under white, then ink, red, green and grey on the band.
    for (const [a, b] of [[tone, band], [tone, '#faf9f1'], [tone, '#ffffff'], ['#141b22', band], ['#a81e1a', band], ['#1c5a2c', band], ['#56605c', band]]) {
      expect(contrast(a, b), `${name} ${a} on ${b}`).toBeGreaterThanOrEqual(4.5)
    }
  }
})

test('the editor indents, lets the keyboard leave and says why it cannot run', async ({ page }) => {
  await page.goto('/programming')
  const code = page.getByLabel('Code')
  await expect(page.getByRole('button', { name: 'Run', exact: true })).toBeDisabled()
  await expect(page.locator('#no-run')).toBeVisible()
  await code.fill('')
  await code.press('Tab')
  await expect(code).toHaveValue('    ')
  await expect(code).toBeFocused()
  await code.press('Escape')
  await code.press('Tab')
  await expect(page.getByLabel('Input')).toBeFocused()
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

// Points in an SVG drawing's own units, as places on the screen.
const place = (page: Page, drawing: string, x: number, y: number) => page.locator(drawing).evaluate((el, [x, y]) => {
  const point = new DOMPoint(x, y).matrixTransform((el as SVGSVGElement).getScreenCTM()!)
  return { x: point.x, y: point.y }
}, [x, y])

for (const input of ['mouse', 'touch'] as const) {
  test.describe(`dragging by ${input}`, () => {
    test.use(input === 'touch'
      ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }
      : { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })

    async function drag(page: Page, drawing: string, from: number[], to: number[], end: 'drop' | 'cancel' | 'hold' = 'drop') {
      const [a, b] = [await place(page, drawing, from[0], from[1]), await place(page, drawing, to[0], to[1])]
      const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
      if (input === 'mouse') {
        await page.mouse.move(a.x, a.y)
        await page.mouse.down()
        for (const { x, y } of [middle, b]) await page.mouse.move(x, y, { steps: 3 })
        if (end === 'drop') await page.mouse.up()
        return
      }
      const client = await page.context().newCDPSession(page)
      const send = (type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel', touchPoints: { x: number, y: number }[]) =>
        client.send('Input.dispatchTouchEvent', { type, touchPoints })
      await send('touchStart', [a])
      await send('touchMove', [middle])
      await send('touchMove', [b])
      if (end !== 'hold') await send(end === 'drop' ? 'touchEnd' : 'touchCancel', [])
    }

    test('robot parts snap on, come back off and survive a miss', async ({ page }) => {
      await page.goto('/technocrats')
      await page.locator('.kit').evaluate(el => el.scrollIntoView({ block: 'center' }))
      const status = page.locator('#kit [role="status"]')
      const pull = (from: number[], to: number[], end?: 'drop' | 'cancel') => drag(page, '.kit', from, to, end)
      const targets = () => page.locator('[data-target]').evaluateAll(all => all.map(el => el.getAttribute('data-target')))
      expect(await targets()).toEqual(['D1', 'D2', 'C', 'A'])
      // Name, a point on the part in the frame, the same point on the robot.
      const moves: [string, number[], number[]][] = [
        ['Head', [165, 210], [800, 242]], ['Left arm', [124, 420], [688, 354]], ['Right arm', [208, 420], [912, 354]],
        ['Chain belt', [396, 376], [771, 446]], ['Gamosa', [165, 580], [800, 270]],
      ]
      for (const [i, [name, from, to]] of moves.entries()) {
        await pull(from, [to[0] + 14, to[1] - 14])
        await expect(status).toContainText(i < 4 ? `${i + 3} of 7` : 'It’s awake')
        await expect(page.getByRole('button', { name })).toHaveAttribute('aria-pressed', 'true')
      }
      expect(await targets()).toEqual([])
      const head = page.locator('[data-part="A"]')
      const fitted = await head.getAttribute('style')
      await pull([800, 242], [600, 600])
      if (input === 'touch') await pull([800, 242], [165, 210], 'cancel')
      await expect(status).toContainText('It’s awake')
      expect(await head.getAttribute('style')).toBe(fitted)
      await pull([800, 242], [165, 210])
      await expect(status).toHaveText('6 of 7 parts fitted.')
      expect(await targets()).toEqual(['A'])
    })

    test('the plug follows the pointer and snaps to a socket', async ({ page }) => {
      await page.goto('/gdg')
      await page.locator('.board').evaluate(el => el.scrollIntoView({ block: 'center' }))
      const plug = page.locator('.plug-end')
      const selected = page.locator('.lines [aria-pressed="true"]')
      const pull = (from: number[], to: number[], end?: 'drop' | 'cancel' | 'hold') => drag(page, '.board > svg', from, to, end)
      let x = 808
      for (const [name, title, next] of [['A hackathon', 'TechSprint', 1086], ['GitHub', 'Mastering GitHub', 1225], ['The cloud', 'Google Cloud Quiz', 947], ['The shell', 'From Boot', 808]] as const) {
        await pull([x, 384], [next + 20, 404])
        await expect(plug).toHaveAttribute('transform', `translate(${next} 384)`)
        await expect(selected).toHaveText(name)
        await expect(page.getByRole('status')).toContainText(title)
        await expect(page.locator('.bulb').nth([808, 947, 1086, 1225].indexOf(next))).not.toHaveAttribute('fill', '#fff')
        x = next
      }
      await pull([808, 384], [600, 80])
      await expect(plug).toHaveAttribute('transform', 'translate(808 384)')
      await expect(selected).toHaveText('The shell')
      if (input === 'touch') {
        await pull([808, 384], [1086, 384], 'cancel')
        await expect(selected).toHaveText('The shell')
        await expect(plug).toHaveAttribute('transform', 'translate(808 384)')
      }
      await pull([808, 384], [1000, 540], 'hold')
      const [, px, py] = (await plug.getAttribute('transform'))!.match(/\((\S+) (\S+)\)/)!.map(Number)
      expect(Math.hypot(px - 1000, py - 540)).toBeLessThan(4)
    })
  })
}

test('no part carries a letter badge, and dashed targets stay apart', async ({ page }) => {
  await page.goto('/technocrats')
  await expect(page.locator('.kit text')).toHaveCount(0)
  for (const button of await page.locator('.parts button').all()) await expect(button).toHaveText(/^(Legs|Left arm|Right arm|Core|Chain belt|Head|Gamosa): /)
  await page.getByRole('button', { name: 'Build the rest' }).click()
  await expect(page.locator('[data-target]')).toHaveCount(0)
  await page.getByRole('button', { name: 'Take it apart' }).click()
  const boxes = await page.locator('[data-target]').evaluateAll(all => all.map(el => el.getBoundingClientRect().toJSON()))
  expect(boxes).toHaveLength(6)
  for (const [i, a] of boxes.entries()) for (const b of boxes.slice(i + 1)) {
    expect(a.right < b.left || b.right < a.left || a.bottom < b.top || b.bottom < a.top).toBe(true)
  }
})

test('one of the sixteen switch settings shows the Google colors', async ({ page }) => {
  // The winning combination: blue, red and green on, yellow off.
  const winning = [true, true, false, true]
  const google = ['#4285f4', '#ea4335', '#f9ab00', '#34a853']
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/gdg')
  const switches = ['Blue', 'Red', 'Yellow', 'Green'].map(name => page.getByRole('switch', { name }))
  const fills = () => page.locator('.members').evaluateAll(all => all.map(el => el.getAttribute('fill')!))
  expect(await fills()).not.toEqual(google)
  const cable = await page.locator('.cord path').first().getAttribute('d')
  const seen = new Set<string>()
  for (let setting = 0; setting < 16; setting++) {
    const wanted = switches.map((_, i) => Boolean(setting >> i & 1))
    for (const [i, on] of wanted.entries()) if (await switches[i].getAttribute('aria-checked') !== String(on)) {
      const before = await fills()
      await switches[i].press('Space')
      await expect(switches[i]).toHaveAttribute('aria-checked', String(on))
      const after = await fills()
      after.forEach((color, i) => expect(color).not.toBe(before[i]))
    }
    const colors = await fills()
    seen.add(colors.join())
    if (wanted.join() === winning.join()) expect(colors).toEqual(google)
    else for (const color of colors) expect(google).not.toContain(color)
  }
  expect(seen.size).toBe(16)
  expect(await page.locator('.cord path').first().getAttribute('d')).toBe(cable)
  await expect(page.locator('.lines [aria-pressed="true"]')).toHaveText('The shell')
})

const parts = (page: Page) => page.locator('.line-in').evaluate(el => {
  const box = (selector: string) => {
    const { left, right, top, bottom } = el.querySelector(selector)!.getBoundingClientRect()
    return { left, right, x: (left + right) / 2, y: (top + bottom) / 2 }
  }
  return { tip: box('.tip'), hole: box('.hole'), collar: box('.collar'), label: box('.socket > span:last-child') }
})
// How much of the tip is in the hole. Below zero, the plug is still outside.
const inside = async (page: Page) => {
  const { tip, hole } = await parts(page)
  return (tip.right - hole.left) / (tip.right - tip.left)
}

for (const touch of [false, true]) {
  test(`the chapter plug follows a drag and only opens from the socket, ${touch ? 'touch' : 'mouse'}`, async ({ browser }) => {
    const context = await browser.newContext({ baseURL: 'http://127.0.0.1:4173', viewport: touch ? { width: 390, height: 800 } : { width: 1440, height: 900 }, hasTouch: touch, isMobile: touch })
    const page = await context.newPage()
    const visits: string[] = []
    await page.route(/^https:/, route => { visits.push(route.request().url()) })
    await page.goto('/gdg')
    await page.locator('.line-in').evaluate(el => el.scrollIntoView({ block: 'center' }))
    // The scroll has settled once two readings agree.
    await page.waitForTimeout(600)
    const home = (await parts(page)).tip
    expect(await inside(page)).toBeLessThan(-.3)
    const cdp = await context.newCDPSession(page)
    const send = (type: 'Start' | 'Move' | 'End', x = 0, y = 0) =>
      cdp.send('Input.dispatchTouchEvent', { type: `touch${type}`, touchPoints: type === 'End' ? [] : [{ x, y }] })
    const down = async (x: number, y: number) => touch ? send('Start', x, y) : (await page.mouse.move(x, y), page.mouse.down())
    const move = async (x: number, y: number) => { for (let i = 1; i <= 5; i++) await (touch ? send('Move', x, y) : page.mouse.move(x, y)) }
    const up = () => touch ? send('End') : page.mouse.up()
    const grip = { x: home.left - 20, y: home.y }
    const scroll = await page.evaluate(() => scrollY)

    // Pulled out and let go anywhere else, it follows, returns and stays on the page.
    await down(grip.x, grip.y)
    await move(grip.x - 70, grip.y - 80)
    const pulled = (await parts(page)).tip
    expect(Math.abs(pulled.x - home.x + 70)).toBeLessThan(2)
    expect(Math.abs(pulled.y - home.y + 80)).toBeLessThan(2)
    await up()
    await expect.poll(async () => Math.abs((await parts(page)).tip.x - home.x)).toBeLessThan(1)
    await page.waitForTimeout(800)
    expect(visits).toEqual([])
    expect(await page.evaluate(() => scrollY)).toBe(scroll)

    // Barely in, it slides back out. The part past the far edge of the hole is out of sight.
    const { tip, hole } = await parts(page)
    const gap = hole.left - tip.right
    await down(grip.x, grip.y)
    await move(grip.x + gap + (touch ? 25 : 40), grip.y + 30)
    const entered = await parts(page)
    expect(Math.abs(entered.tip.y - entered.hole.y)).toBeLessThan(1)
    const shows = (x: number) => page.evaluate(([x, y]) => Boolean(document.elementFromPoint(x, y)?.closest('.head')), [x, entered.tip.y])
    const edge = entered.hole.right - (touch ? 2.5 : 4)
    expect(entered.tip.right).toBeLessThan(entered.label.left)
    expect(await shows(entered.hole.x)).toBe(true)
    expect(await shows(edge)).toBe(false)
    await up()
    await expect.poll(async () => Math.abs((await parts(page)).tip.x - home.x)).toBeLessThan(1)
    expect(visits).toEqual([])

    // Pushed in, it stops at the collar, clear of the words, and connects once.
    await down(grip.x, grip.y)
    await move(grip.x + 600, grip.y + 40)
    // The collar covers the hole, so none of the pin shows.
    const full = await parts(page)
    expect(Math.abs(full.collar.right - full.hole.right)).toBeLessThan(3)
    expect(full.label.left - full.collar.right).toBeGreaterThan(8)
    await up()
    await expect.poll(() => visits.length).toBe(1)
    await page.waitForTimeout(900)
    expect(visits).toEqual([clubs[3].external])
    await context.close()
  })
}

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`the chapter link seats the plug and leaves once, motion ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion })
    const visits: string[] = []
    // Hold the request, so this page stays and could ask again.
    await page.route(/^https:/, route => { visits.push(route.request().url()) })
    await page.goto('/gdg')
    const link = page.getByRole('link', { name: 'Join the chapter' })
    await link.evaluate(el => el.scrollIntoView({ block: 'center' }))
    if (reducedMotion === 'reduce') {
      await link.press('Enter', { noWaitAfter: true })
      await expect.poll(() => visits.length).toBe(1)
    } else {
      await expect.poll(() => page.locator('.plug').evaluate(el => new DOMMatrix(getComputedStyle(el).transform).e)).toBe(0)
      expect(await inside(page)).toBeLessThan(-.3)
      const seated = await link.evaluate(async (el: HTMLElement) => {
        for (let i = 0; i < 3; i++) el.click()
        await new Promise(resolve => setTimeout(resolve, 560))
        const [collar, hole] = ['.collar', '.hole'].map(selector => el.querySelector(selector)!.getBoundingClientRect())
        return collar.right - hole.right
      })
      expect(Math.abs(seated)).toBeLessThan(3)
      await expect.poll(() => visits.length).toBe(1)
    }
    await page.waitForTimeout(900)
    expect(visits).toEqual([clubs[3].external])
  })
}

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

test('links within a page glide there and keep the address, or jump with reduced motion', async ({ page }) => {
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    await page.emulateMedia({ reducedMotion })
    await page.goto('/mavericks')
    const first = await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Join' }).evaluate(async (link: HTMLElement) => {
      link.click()
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      return document.querySelector('#join')!.getBoundingClientRect().top
    })
    if (reducedMotion === 'reduce') expect(Math.abs(first)).toBeLessThan(2)
    else expect(first).toBeGreaterThan(500)
    await expect(page).toHaveURL('/mavericks#join')
    await expect.poll(() => page.locator('#join').evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2)
  }
})
