import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
})

test.describe('static homepage', () => {
  test.use({ javaScriptEnabled: false })

  test('heading and section links work without JavaScript', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toBeInViewport()
    const nav = page.getByRole('navigation', { name: 'Main' })
    const logo = nav.getByRole('link', { name: 'techboard@iiitg' }).locator('img')
    await expect(logo).toBeVisible()
    await expect.poll(() => logo.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
    for (const id of ['clubs', 'entropy', 'gymkhana', 'contact']) {
      await nav.getByRole('link', { name: id }).click()
      await expect(page.locator('#' + id)).toBeInViewport()
    }
  })
})

for (const width of [390, 1440]) {
  test.describe(`campus at ${width}px`, () => {
    test.use({ viewport: { width, height: width === 390 ? 844 : 900 }, hasTouch: width === 390 })

    test('campus entrance and cable links reach their destinations', async ({ page }) => {
      const header = page.getByRole('banner')
      const entrance = header.getByRole('link', { name: /enter the network/i })
      await expect(header.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 })
      await expect(entrance).toBeInViewport({ ratio: 1 })
      await entrance.click()
      await expect(page).toHaveURL('/#main')
      await expect(page.getByRole('main')).toBeInViewport()
      for (const id of ['programming', 'mavericks', 'technocrats', 'gdg']) {
        await page.goto('/')
        const node = header.locator(`a[href="#${id}"]`)
        await expect(node).toBeInViewport({ ratio: 1 })
        if (width === 390) {
          await node.tap()
        }
        else await node.press('Enter')
        await expect(page).toHaveURL('/#' + id)
        await expect(page.locator('article#' + id)).toBeInViewport()
      }
    })
  })
}

test('keyboard navigation reaches the main content and all four sections', async ({ page }) => {
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/#main')
  await expect(page.getByRole('main')).toBeInViewport()
  for (const id of ['clubs', 'entropy', 'gymkhana', 'contact']) {
    await page.getByRole('navigation').getByRole('link', { name: id }).press('Enter')
    await expect(page).toHaveURL('/#' + id)
    await expect(page.locator('#' + id)).toBeInViewport()
  }
  await page.getByRole('navigation').getByRole('link', { name: 'techboard@iiitg' }).click()
  await expect(page.getByRole('navigation')).toBeInViewport()
})

for (const width of [390, 1440]) {
  test(`footer ends with the address at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 })
    const footer = page.getByRole('contentinfo')
    const address = footer.locator('address')
    const link = footer.getByRole('link', { name: 'iiitg.ac.in', exact: true })
    await expect(footer.getByText('~ $ ▮', { exact: true })).toHaveCount(0)
    await expect(address).toContainText('Guwahati 781015, Assam')
    const linkBox = (await link.boundingBox())!
    const addressBox = (await address.boundingBox())!
    expect(linkBox.y + linkBox.height).toBeLessThan(addressBox.y)
    const roles = await footer.locator('dl').boundingBox()
    expect(roles!.y + roles!.height).toBeLessThan(addressBox.y)
  })
}

test('club directories and all nine supplied destinations are available', async ({ page }) => {
  for (const id of ['programming', 'mavericks', 'technocrats', 'gdg']) {
    for (const directory of [page.getByRole('log'), page.locator('#gymkhana')]) {
      await directory.locator(`a[href="#${id}"]`).click()
      await expect(page.locator('article#' + id)).toBeInViewport()
    }
  }
  for (const href of [
    'https://www.iiitg.ac.in/programming-club.html',
    'https://www.iiitg.ac.in/mavericks-the-machine-learning-society.html',
    'https://www.iiitg.ac.in/techno-crats.html',
    'https://linktr.ee/technocrats.iiitg',
    'https://gdg.community.dev/gdg-on-campus-indian-institute-of-information-technology-guwahati-india/',
    'https://x.com/entropy_iiitg',
    'https://in.linkedin.com/company/entropy-iiit-guwahati',
    'mailto:gymkhana@iiitg.ac.in',
    'https://www.iiitg.ac.in/',
  ]) {
    await expect(page.locator(`a[href="${href}"]`)).toBeVisible()
  }
})

test('Gymkhana club links meet WCAG AA text contrast', async ({ page }) => {
  const ratios = await page.locator('#gymkhana').evaluate(section => {
    function luminance(rgb: string) {
      const [r, g, b] = rgb.match(/\d+/g)!.map(channel => {
        const value = Number(channel) / 255
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const background = luminance(getComputedStyle(section).backgroundColor)
    return Array.from(section.querySelectorAll('a'), link => {
      const text = luminance(getComputedStyle(link).color)
      return (Math.max(text, background) + 0.05) / (Math.min(text, background) + 0.05)
    })
  })
  expect(ratios).toHaveLength(4)
  expect(Math.min(...ratios)).toBeGreaterThanOrEqual(4.5)
})

test('terminal shortcuts display results and return focus for typing', async ({ page }) => {
  for (const [name, result] of [
    ['help', 'clear terminal'],
    ['cat programming', 'Competitive programming'],
    ['cat mavericks', 'Learn machine learning'],
    ['cat technocrats', 'robotics and emerging tech'],
    ['cat gdg', 'Formerly the Google Developer Student Club'],
    ['entropy', 'Monsoon Semester'],
    ['tree', 'Students’ Gymkhana Council'],
  ]) {
    await page.getByRole('button', { name, exact: true }).click()
    await expect(page.getByRole('log')).toContainText(result)
    await expect(page.getByRole('textbox')).toBeFocused()
  }
})

test('terminal input has an underline after running a command by keyboard', async ({ page }) => {
  const input = page.getByRole('textbox', { name: 'Terminal command' })
  const inputStyle = () => input.evaluate(element => {
    const style = getComputedStyle(element)
    return { outline: style.outlineStyle, underline: parseFloat(style.borderBottomWidth) }
  })
  const resting = await inputStyle()
  await input.fill('help')
  await input.press('Enter')
  await expect(input).toBeFocused()
  const focused = await inputStyle()
  expect(focused.outline).toBe('none')
  expect(focused.underline).toBeGreaterThan(resting.underline)
})

test.describe('homepage motion', () => {
  test.use({ reducedMotion: 'reduce', viewport: { width: 1440, height: 1250 } })

  test('heading and terminal reveal without blocking keyboard input', async ({ page }) => {
    const intro = page.locator('h1, .terminal')
    for (const item of await intro.all()) await expect(item).toHaveCSS('opacity', '1')

    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.waitForFunction(() => [...document.querySelectorAll('h1, .terminal')].every(item => {
      const opacity = Number(getComputedStyle(item).opacity)
      return opacity > 0 && opacity < 1
    }), undefined, { timeout: 2000 })

    const input = page.getByRole('textbox', { name: 'Terminal command' })
    await input.focus()
    await page.keyboard.type('help')
    await page.keyboard.press('Enter')
    await expect(page.getByRole('log')).toContainText('clear terminal')
    await expect(input).toBeFocused()
    for (const item of await intro.all()) await expect(item).toHaveCSS('opacity', '1')
  })

  test('campus artwork gains depth on scroll and settles with reduced motion', async ({ page }) => {
    const offset = (name: string) => page.locator(`.campus [data-layer="${name}"]`).evaluate(el =>
      new DOMMatrix(getComputedStyle(el).transform).m42)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.evaluate(() => window.scrollTo(0, 600))
    await expect.poll(async () => {
      const sun = await offset('sun')
      const hills = await offset('hills-far')
      const city = await offset('city')
      return sun > hills && hills > city && city > 0
    }).toBe(true)
    expect(await offset('street')).toBe(0)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const name of ['sun', 'hills-far', 'city']) await expect.poll(() => offset(name)).toBe(0)
  })

  test('section text waits until it is inside the viewport before revealing', async ({ page }) => {
    const heading = page.getByRole('heading', { name: 'four clubs' })
    const dimmest = () => heading.evaluate(el => Math.min(...[el, ...el.querySelectorAll('*')]
      .map(node => Number(getComputedStyle(node).opacity))))
    expect(await dimmest()).toBe(1)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    const placeAt = (ratio: number) => heading.evaluate((el, ratio) =>
      window.scrollBy(0, el.getBoundingClientRect().top - innerHeight * ratio), ratio)
    await placeAt(0.95)
    await page.waitForTimeout(1200)
    expect(await dimmest()).toBeLessThan(0.2)
    await placeAt(0.6)
    await expect.poll(dimmest).toBe(1)
  })

  test('footer finishes revealing at the end of the page', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    const dim = () => page.locator('footer').evaluate(footer =>
      [...footer.querySelectorAll('*')].filter(el => getComputedStyle(el).opacity !== '1').length)
    for (const [width, height] of [[390, 844], [1440, 900], [1440, 2200]]) {
      await page.setViewportSize({ width, height })
      await page.goto('about:blank')
      await page.goto('/')
      await expect(page.locator('h1 span').first()).toBeAttached()
      await expect.poll(dim).toBeGreaterThan(0)
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
      await expect.poll(dim).toBe(0)
    }
  })

  test('Gymkhana poles rise on scroll', async ({ page }) => {
    const poles = page.locator('.poles')
    const offset = () => poles.evaluate(el => new DOMMatrix(getComputedStyle(el).transform).m42)
    expect(await offset()).toBe(0)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await expect.poll(offset).toBeGreaterThan(0)
    await poles.evaluate(el => el.parentElement!.scrollIntoView())
    await expect.poll(offset).toBe(0)
  })

  test('club art moves on scroll and settles with reduced motion', async ({ page }) => {
    const art = page.locator('#programming pre')
    const original = await art.textContent()
    const moving = () => art.locator('span').evaluateAll(chars =>
      chars.some(char => getComputedStyle(char).transform !== 'none'))
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await art.evaluate(el => window.scrollBy(0, el.getBoundingClientRect().top - innerHeight * 0.8))
    await expect.poll(moving).toBe(true)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect.poll(moving).toBe(false)
    expect(await art.textContent()).toBe(original)
  })

  test('club art flows out of the drawing above it and forms the next one', async ({ page }) => {
    const art = page.locator('#mavericks pre')
    const original = await art.textContent()
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    const placeAt = (ratio: number) => art.evaluate((el, ratio) =>
      window.scrollBy(0, el.getBoundingClientRect().top - innerHeight * ratio), ratio)
    const inPreviousArt = () => page.evaluate(() => {
      const box = document.querySelector('#programming pre')!.getBoundingClientRect()
      return [...document.querySelectorAll('#mavericks pre span')].filter(glyph => {
        const { top, bottom } = glyph.getBoundingClientRect()
        return Number(getComputedStyle(glyph).opacity) > 0.1 && top > box.top - 20 && bottom < box.bottom + 20
      }).length
    })
    await placeAt(0.86)
    await expect.poll(inPreviousArt).toBeGreaterThan(5)
    await placeAt(0.3)
    await expect.poll(inPreviousArt).toBe(0)
    await expect.poll(() => art.textContent()).toBe(original)
    await expect.poll(() => art.locator('span').evaluateAll(glyphs => glyphs.every(glyph => {
      const style = getComputedStyle(glyph)
      return style.transform === 'none' && style.opacity === '1'
    }))).toBe(true)
  })

  test('Gymkhana directory reveals on scroll and settles with reduced motion', async ({ page }) => {
    const item = page.locator('#gymkhana .directory li').last()
    await expect(item).toHaveCSS('opacity', '1')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await item.evaluate(el => window.scrollBy(0, el.getBoundingClientRect().top - innerHeight * 0.8))
    await expect.poll(async () => {
      const opacity = await item.evaluate(el => Number(getComputedStyle(el).opacity))
      return opacity > 0 && opacity < 1
    }, { timeout: 2000, intervals: [20] }).toBe(true)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(item).toHaveCSS('opacity', '1')
  })

  test('guide brightens on scroll and stays complete with reduced motion', async ({ page }) => {
    const section = page.locator('#gymkhana')
    const opacity = () => section.evaluate(el => Number(getComputedStyle(el, '::before').opacity))
    expect(await opacity()).toBe(1)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await expect.poll(opacity).toBeLessThan(1)
    const initial = await opacity()
    expect(initial).toBeGreaterThan(0)
    await section.evaluate(el => el.scrollIntoView())
    await expect.poll(opacity).toBeGreaterThan(initial)
    await page.evaluate(() => window.scrollTo(0, 0))
    await expect.poll(opacity).toBe(initial)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect.poll(opacity).toBe(1)
  })
})

test('Gymkhana guide line reaches the footer at each layout', async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 850 })
    const guide = await page.locator('#gymkhana').evaluate(section => {
      const footer = document.querySelector('footer')!
      const line = getComputedStyle(section, '::before')
      const footerLine = getComputedStyle(footer, '::before')
      const sectionBox = section.getBoundingClientRect()
      const footerBox = footer.getBoundingClientRect()
      return {
        end: sectionBox.top + parseFloat(line.top) + parseFloat(line.height),
        footerTop: footerBox.top,
        x: sectionBox.left + parseFloat(line.left),
        footerX: footerBox.left + parseFloat(footerLine.left),
        width: parseFloat(line.borderLeftWidth),
      }
    })
    expect(guide.width).toBeGreaterThan(0)
    expect(guide.end).toBeCloseTo(guide.footerTop, 0)
    expect(guide.x).toBeCloseTo(guide.footerX, 0)
  }
})

test('terminal handles typed commands, literal markup and clearing history', async ({ page }) => {
  const input = page.getByRole('textbox', { name: 'Terminal command' })
  const log = page.getByRole('log')
  for (const [command, result] of [
    ['  CAT   clubs/*  ', 'competitive programming'],
    ['events', 'From Boot to Shell'],
    ['contact', 'gymkhana@iiitg.ac.in'],
    ['<b>hello</b>', 'Unknown command'],
  ]) {
    await input.fill(command)
    await input.press('Enter')
    await expect(log).toContainText(result, { ignoreCase: true })
    if (command === 'events') await expect(page.locator('#log, a[href="#log"]')).toHaveCount(0)
    await expect(input).toHaveValue('')
  }
  await expect(log).toContainText('<b>hello</b>')
  await expect(log.locator('b')).toHaveCount(0)
  await input.fill('clear')
  await page.getByRole('button', { name: 'run' }).click()
  await expect(log).toBeEmpty()
})

for (const width of [320, 390, 768, 1440]) {
  test(`page and terminal fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 })
    await page.getByRole('textbox').fill('x'.repeat(120))
    await page.getByRole('textbox').press('Enter')
    await page.getByRole('button', { name: 'tree' }).click()
    await expect(page.getByRole('log')).toContainText('welfare/')
    const overflowing = await page.locator('html, h1, h2, h3, a, [role="log"]').evaluateAll(elements =>
      elements.filter(element => element.scrollWidth > element.clientWidth + 1 ||
        element.getBoundingClientRect().right > innerWidth + 1 ||
        element.getBoundingClientRect().left < -1).map(element => element.id || element.tagName)
    )
    expect(overflowing).toEqual([])
  })
}

for (const width of [320, 390, 768]) {
  test.describe(`touch layout at ${width}px`, () => {
    test.use({ viewport: { width, height: 850 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' })

    test('cable dots stay unlabelled, named for assistive tech and clear of each other', async ({ page }) => {
      const nodes = page.locator('.connection')
      const boxes = []
      for (const name of ['Programming Club', 'Mavericks, the Machine Learning Society', 'Technocrats', 'GDG on Campus']) {
        const node = page.getByRole('banner').getByRole('link', { name, exact: true })
        await expect(node.locator('span')).toBeHidden()
        const box = (await node.boundingBox())!
        expect(box.x).toBeGreaterThanOrEqual(0)
        boxes.push({ x: box.x + box.width / 2, y: box.y + box.height / 2 })
      }
      await expect(nodes).toHaveCount(4)
      for (const [i, a] of boxes.entries()) {
        for (const b of boxes.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(44)
      }
    })

    test('navigation and club links have comfortable touch targets', async ({ page }) => {
      for (const link of await page.locator('nav a, .connection, .links a, .directory a').all()) {
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(43.5)
      }
    })

    test('campus artwork keeps its proportions', async ({ page }) => {
      const ratio = await page.locator('.campus [data-layer="sun"]').evaluate(el => {
        const { width, height } = el.getBoundingClientRect()
        return width / height
      })
      expect(ratio).toBeCloseTo(1, 1)
    })
  })
}
