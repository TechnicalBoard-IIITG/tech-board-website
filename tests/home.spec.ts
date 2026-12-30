import { expect, test } from '@playwright/test'

// In the order they hang on the homepage wires.
const clubIds = ['programming', 'technocrats', 'mavericks', 'gdg']
const boardIds = ['entropy', 'writeups', 'events', 'projects', 'resources', 'team']
const boardNames = boardIds.map(id => id === 'writeups' ? 'write-ups' : id)

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
})

test.describe('static homepage', () => {
  test.use({ javaScriptEnabled: false })

  test('heading, arrow and cable links work without JavaScript', async ({ page }) => {
    const header = page.getByRole('banner')
    await expect(header.getByRole('heading', { level: 1 })).toBeInViewport()
    await expect(header.getByRole('navigation')).toHaveCount(0)
    await header.getByRole('link', { name: 'Scroll to content' }).click()
    await expect(page).toHaveURL('/#main')
    await expect(page.getByRole('main')).toBeInViewport()
    await page.goto('/')
    await header.getByRole('link', { name: 'Programming Club' }).click()
    await expect(page).toHaveURL('/programming')
  })
})

for (const width of [390, 1440]) {
  test.describe(`campus at ${width}px`, () => {
    test.use({ viewport: { width, height: width === 390 ? 844 : 900 }, hasTouch: width === 390 })

    test('campus entrance and terminal links scroll smoothly to centered content', async ({ page }) => {
      const header = page.getByRole('banner')
      const entrance = header.getByRole('link', { name: 'Scroll to content' })
      await expect(header.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 })
      await expect(header.getByRole('navigation')).toHaveCount(0)
      await expect(header.getByText(/enter the network/i)).toHaveCount(0)
      for (const id of ['main', 'programming', 'mavericks', 'technocrats', 'gdg']) {
        await page.goto('/')
        await page.evaluate(() => document.fonts.ready)
        await expect(header.locator('h1 span').first()).toBeAttached()
        const link = id === 'main' ? entrance : page.getByRole('log').locator(`a[href="#${id}"]`)
        const content = page.locator(id === 'main' ? '#main .intro' : `article#${id} > div`)
        await link.scrollIntoViewIfNeeded()
        await expect(link).toBeInViewport({ ratio: 1 })
        const positions = await page.evaluateHandle(() => {
          const samples = [scrollY]
          addEventListener('scroll', () => samples.push(scrollY))
          return samples
        })
        if (id === 'main') await link.click()
        else await link.press('Enter')
        await expect(page).toHaveURL('/#' + id)
        await expect.poll(() => content.evaluate(el => {
          const { top, height } = el.getBoundingClientRect()
          if (height > innerHeight) return Math.max(-top, top - innerHeight / 2, 0)
          return Math.abs(top + height / 2 - innerHeight / 2)
        }), { message: `center ${id} content in the viewport` }).toBeLessThan(4)
        const [start, ...samples] = await positions.jsonValue()
        const end = await page.evaluate(() => scrollY)
        expect(samples.some(y => y > start + 2 && y < end - 2), id).toBe(true)
        // It never shows the destination first and then goes back.
        expect(samples, id).toEqual(samples.toSorted((a, b) => a - b))
        await positions.dispose()
      }
    })

    test('hero title and wires sit nearer the top of the campus', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.reload()
      const eyebrow = page.getByText('IIIT GUWAHATI', { exact: true })
      const wire = page.locator('[data-layer="street"] > g path').first()
      await expect(eyebrow).toBeInViewport()
      await expect(wire).toBeInViewport()
      expect((await eyebrow.boundingBox())!.y).toBeLessThan(width === 390 ? 235 : 340)
      expect((await wire.boundingBox())!.y).toBeLessThan(width === 390 ? 75 : 105)
    })

    test('hero copy shares a visible left edge', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.reload()
      await page.evaluate(() => document.fonts.ready)
      const leftEdges = await page.locator('.welcome > p, .welcome > h1').evaluateAll(elements => {
        const context = document.createElement('canvas').getContext('2d')!
        return elements.map(element => {
          const text = element.firstChild!
          const range = document.createRange()
          range.setStart(text, 0)
          range.setEnd(text, 1)
          const { fontWeight, fontSize, fontFamily } = getComputedStyle(element)
          context.font = `${fontWeight} ${fontSize} ${fontFamily}`
          return range.getBoundingClientRect().left - context.measureText(text.textContent![0]).actualBoundingBoxLeft
        })
      })
      expect(Math.max(...leftEdges) - Math.min(...leftEdges)).toBeLessThanOrEqual(2)
    })

    test('cable dots are named links on their wires, which carry current without hover', async ({ page }) => {
      const dots = page.locator('.connection')
      if (width === 390) {
        // No room for them here. The list and the club sections have every page.
        for (const dot of await dots.all()) await expect(dot).toBeHidden()
        const ways = await page.locator('.pages a, #clubs .enter').evaluateAll(all => all.map(el => el.checkVisibility() && el.getAttribute('href')))
        expect(ways.sort()).toEqual(['programming', 'mavericks', 'technocrats', 'gdg', ...boardIds].map(id => '/' + id).sort())
        return
      }
      const shaft = (await page.locator('[data-layer="street"]').boundingBox())!
      const pole = shaft.x + shaft.width * 900 / 1440
      const middles = await dots.evaluateAll(all => all.map(el => el.getBoundingClientRect().x + 22))
      expect(middles.map(x => x < pole)).toEqual([...Array(4).fill(true), ...Array(6).fill(false)])
      // Scattered over two wires on the left and three on the right.
      const heights = await dots.evaluateAll(all => all.map(el => el.getBoundingClientRect().y))
      const [upperLeft, lowerLeft, upperRight, middleRight, lowerRight] = [[0, 2], [2, 4], [4, 6], [6, 9], [9, 10]].map(([from, to]) => heights.slice(from, to))
      for (const [above, below] of [[upperLeft, lowerLeft], [upperRight, middleRight], [middleRight, lowerRight]])
        expect(Math.min(...below) - Math.max(...above)).toBeGreaterThan(40)
      // No two gaps along a side match.
      for (const side of [middles.slice(0, 4), middles.slice(4)]) {
        const spaces = side.sort((a, b) => a - b).slice(1).map((x, i) => Math.round(x - side[i]))
        expect(new Set(spaces).size).toBe(spaces.length)
      }
      await expect(dots).toHaveText(['Programming', 'Technocrats', 'Mavericks', 'GDG on Campus', ...boardNames])
      expect(await dots.evaluateAll(all => all.map(el => el.getAttribute('href')))).toEqual(
        [...clubIds, ...boardIds].map(id => '/' + id))
      for (const dot of await dots.all()) await expect(dot).toBeInViewport({ ratio: 1 })
      const gaps = await dots.evaluateAll(all => {
        const wires = [...document.querySelectorAll<SVGPathElement>('[data-layer="street"] > g path')]
        const points = wires.flatMap(wire => Array.from({ length: 3001 }, (_, i) =>
          wire.getPointAtLength(wire.getTotalLength() * i / 3000).matrixTransform(wire.getScreenCTM()!)))
        return all.map(dot => {
          const { x, y, width, height } = dot.getBoundingClientRect()
          return Math.min(...points.map(point => Math.hypot(point.x - x - width / 2, point.y - y - height / 2)))
        })
      })
      for (const gap of gaps) expect(gap).toBeLessThan(1)
      const flow = () => page.locator('.current').evaluateAll(cables => cables.map(cable => ({
        visible: getComputedStyle(cable).opacity === '1',
        offset: getComputedStyle(cable.querySelector('path')!).strokeDashoffset,
      })))
      await expect(page.locator('.current')).toHaveCount(5)
      // Long enough to rule out a one-off entrance.
      await page.waitForTimeout(4000)
      const later = await flow()
      await page.waitForTimeout(150)
      const after = await flow()
      for (const [i, cable] of after.entries()) {
        expect(cable.visible).toBe(true)
        expect(cable.offset).not.toBe(later[i].offset)
      }
      await page.emulateMedia({ reducedMotion: 'reduce' })
      const still = await flow()
      await page.waitForTimeout(150)
      expect(await flow()).toEqual(still)
    })
  })
}

test('entry links are capitalized and lead to their pages', async ({ page }) => {
  const links = page.locator('main article .enter, #entropy .enter')
  await expect(links).toHaveText(['Enter Programming', 'Enter Mavericks', 'Enter Technocrats', 'Enter GDG on Campus', 'Enter Entropy'])
  expect(await links.evaluateAll(all => all.map(el => el.getAttribute('href')))).toEqual(['/programming', '/mavericks', '/technocrats', '/gdg', '/entropy'])
})

for (const width of [800, 1440, 1920]) {
  test(`cable signals end behind the pole at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.reload()
    // Light every cable for its whole length, then look at the pixels over the pole.
    await page.addStyleTag({ content: '.connection + svg { opacity: 1 !important }' })
    const ends = await page.locator('.connection + svg').evaluateAll(all => all.map(svg => {
      const path = [...svg.querySelectorAll('path')].find(el => getComputedStyle(el).display !== 'none')!
      const end = path.getPointAtLength(path.getTotalLength()).matrixTransform(path.getScreenCTM()!)
      const pole = document.querySelector('[data-layer="pole"]')!
      return { x: end.x, y: end.y, above: Boolean(svg.compareDocumentPosition(pole) & Node.DOCUMENT_POSITION_FOLLOWING) }
    }))
    expect(ends).toHaveLength(10)
    const shaft = 4
    for (const { x, y, above } of ends) {
      expect(above).toBe(true)
      const clip = { x: Math.round(x) - shaft / 2, y: Math.round(y) - 2, width: shaft, height: 4 }
      const shot = (await page.screenshot({ clip })).toString('base64')
      const reddest = await page.evaluate(async source => {
        const image = new Image()
        image.src = 'data:image/png;base64,' + source
        await image.decode()
        const context = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height }).getContext('2d')!
        context.drawImage(image, 0, 0)
        const { data } = context.getImageData(0, 0, image.width, image.height)
        return Math.max(...Array.from({ length: data.length / 4 }, (_, i) => data[i * 4] - data[i * 4 + 2]))
      }, shot)
      expect(reddest).toBeLessThan(20)
    }
  })
}

test('hover and keyboard focus light the wire from a dot to the pole', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const dot = page.locator('.connection[href="/projects"]')
  const wire = page.locator('.connection[href="/projects"] + svg')
  await expect(wire).toHaveCSS('opacity', '0')
  await dot.hover()
  await expect(wire).toHaveCSS('opacity', '1')
  await page.mouse.move(0, 600)
  await expect(wire).toHaveCSS('opacity', '0')
  // Skip link, four clubs, Entropy, Write-ups, Events, Projects.
  for (let i = 0; i < 9; i++) await page.keyboard.press('Tab')
  await expect(dot).toBeFocused()
  await expect(wire).toHaveCSS('opacity', '1')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/projects')
})

test('nothing in the campus sky collides at any width', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const width of [320, 360, 390, 430, 600, 672, 680, 768, 769, 900, 1023, 1024, 1025, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    await page.evaluate(() => document.fonts.ready)
    const { hits, offscreen } = await page.evaluate(() => {
      const box = (name: string, el: Element) => {
        const range = document.createRange()
        range.selectNodeContents(el)
        return { name, box: (el instanceof SVGElement || !el.textContent ? el : range).getBoundingClientRect() }
      }
      const all = (selector: string) => [...document.querySelectorAll(selector)].map((el, i) => box(`${selector} ${i}`, el))
      const labels = all('.connection span')
      const things = [
        ...labels, ...all('.welcome > *'), ...all('[data-layer="birds"] path'), ...all('[data-layer="sun"]'),
        // The shaft and the transformer with its leads. The crossarms are much wider.
        ...all('#pole > path:nth-child(2)'),
      ].filter(({ box }) => box.left < innerWidth)
      const shaft = document.querySelector('[data-layer="street"]')!.getBoundingClientRect()
      things.push({ name: 'shaft', box: new DOMRect(shaft.x + shaft.width * 887 / 1440, shaft.y + shaft.height * .14, shaft.width * 26 / 1440, shaft.height * .7) })
      const hits = things.flatMap((a, i) => things.slice(i + 1).filter(b =>
        Math.min(a.box.right, b.box.right) - Math.max(a.box.left, b.box.left) > 0 &&
        Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top) > 0).map(b => a.name + ' and ' + b.name))
      const wires = [...document.querySelectorAll<SVGPathElement>('[data-layer="street"] > g path')].flatMap(wire =>
        Array.from({ length: 1501 }, (_, i) => wire.getPointAtLength(wire.getTotalLength() * i / 1500).matrixTransform(wire.getScreenCTM()!)))
      // The second crossarm.
      const arm = { left: shaft.x + shaft.width * 798 / 1440, right: shaft.x + shaft.width * 1002 / 1440, top: shaft.y + shaft.height * 259 / 957, bottom: shaft.y + shaft.height * 267 / 957 }
      for (const { name, box } of [...labels, ...all('.welcome > *')]) {
        if (box.left < arm.right && box.right > arm.left && box.top < arm.bottom && box.bottom > arm.top) hits.push(name + ' and the crossarm')
        if (wires.some(({ x, y }) => x > box.left && x < box.right && y > box.top && y < box.bottom)) hits.push(name + ' and a wire')
      }
      return { hits, offscreen: labels.filter(({ box }) => box.left < 0 || box.right > innerWidth).map(({ name }) => name) }
    })
    expect(hits, `${width}px`).toEqual([])
    expect(offscreen, `${width}px`).toEqual([])
  }
})

test('campus entrance shows content immediately with reduced motion', async ({ page }) => {
  const titleGlyphs = page.locator('h1 span')
  await expect(titleGlyphs.first()).toBeAttached()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(titleGlyphs).toHaveCount(0)
  const distance = await page.locator('.welcome a').evaluate(link => {
    const anchor = link as HTMLAnchorElement
    anchor.click()
    const { top, height } = document.querySelector('#main .intro')!.getBoundingClientRect()
    // Centred, or from its top when it is taller than the window.
    return Math.abs(top - Math.max(0, (innerHeight - height) / 2))
  })
  expect(distance).toBeLessThan(4)
})

test('keyboard navigation reaches the main content and all ten pages', async ({ page }) => {
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/#main')
  await expect(page.getByRole('main')).toBeInViewport()
  for (const [index, id] of [...clubIds, ...boardIds].entries()) {
    await page.goto('/')
    for (let tab = 0; tab < index + 2; tab++) await page.keyboard.press('Tab')
    await expect(page.locator(`.connection[href="/${id}"]`)).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL('/' + id)
  }
})

test('the diamond and the name of every pole link open its page', async ({ page }) => {
  const titles = { programming: 'Programming', mavericks: 'Mavericks', technocrats: 'Technocrats', gdg: 'GDG', entropy: 'Entropy', events: 'Events', projects: 'Projects', team: 'Team', resources: 'Resources', writeups: 'Write-ups' }
  for (const [id, title] of Object.entries(titles)) {
    for (const part of ['', ' span']) {
      await page.goto('/')
      await page.locator(`.connection[href="/${id}"]${part}`).click()
      await expect(page).toHaveURL('/' + id)
      await expect(page).toHaveTitle(new RegExp(title))
    }
  }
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
      await expect(page).toHaveURL('/#' + id)
      await expect.poll(() => page.locator(`article#${id} > div`).evaluate(content => {
        const bounds = content.getBoundingClientRect()
        return Math.abs(bounds.top - Math.max(0, (innerHeight - bounds.height) / 2))
      })).toBeLessThan(4)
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
    'https://www.iiitg.ac.in/',
  ]) {
    await expect(page.locator(`a[href="${href}"]`)).toBeVisible()
  }
  await expect(page.locator('#contact').getByRole('link', { name: 'write to the board' })).toHaveAttribute('href', '/team?to=Anyone+kind&about=A+question#join')
})

test('a link to the section already in the address scrolls there again, even right after a scroll', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  for (const id of ['programming', 'mavericks', 'technocrats']) {
    await page.goto('/#' + id)
    // Scroll away and click within the same frame, when native smooth scrolling could be lost.
    await page.locator(`#gymkhana a[href="#${id}"]`).evaluate((link: HTMLElement) => {
      link.scrollIntoView({ block: 'center' })
      link.click()
    })
    await expect.poll(() => page.locator(`article#${id} > div`).evaluate(content => {
      const { top, height } = content.getBoundingClientRect()
      return Math.abs(top - (innerHeight - height) / 2)
    })).toBeLessThan(4)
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
    // A moving terminal can slip out from under a click.
    expect(await page.locator('.terminal').evaluate(el => getComputedStyle(el).transform)).toBe('none')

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

  for (const id of ['programming', 'mavericks']) {
    test(`club anchor #${id} settles artwork, copy and dividers for following clubs`, async ({ page }) => {
      // Low enough that the last club stays out of view once the page has come to rest.
      await page.setViewportSize(id === 'mavericks' ? { width: 900, height: 460 } : { width: 390, height: 720 })
      const destination = page.locator('#' + id)
      const articles = page.locator(`#${id}, #${id} ~ article`)
      const originalArt = await articles.locator('pre').allTextContents()
      const lastClub = articles.last()
      const lastHeading = lastClub.locator('h3')
      const lastArt = lastClub.locator('pre')
      const settled = () => articles.evaluateAll((clubs, originals) => clubs.every((club, index) => {
        const copy = club.querySelectorAll('h3, p, p span, .links')
        const glyphs = club.querySelectorAll('pre span')
        const rule = getComputedStyle(club, '::after').transform
        return club.querySelector('pre')?.textContent === originals[index] &&
          [...copy, ...glyphs].every(node => getComputedStyle(node).opacity === '1') &&
          [...glyphs].every(node => getComputedStyle(node).transform === 'none') &&
          new DOMMatrix(rule === 'none' ? undefined : rule).a === 1
      }), originalArt)
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await expect(lastArt.locator('span').first()).toBeAttached()
      await page.getByRole('log').locator(`a[href="#${id}"]`).click()
      await expect(page).toHaveURL('/#' + id)
      await expect(destination).toBeInViewport()
      await expect.poll(settled).toBe(true)
      await expect(lastHeading).not.toBeInViewport()

      if (id === 'mavericks') {
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
        await expect(lastHeading).toHaveCSS('opacity', '0')
        await lastArt.evaluate(el => window.scrollBy(0, el.getBoundingClientRect().top - innerHeight * 0.85))
        await expect.poll(() => lastArt.locator('span').evaluateAll(glyphs => glyphs.some(glyph => {
          const style = getComputedStyle(glyph)
          return Number(style.opacity) > 0 && style.transform !== 'none'
        }))).toBe(true)
        await lastHeading.evaluate(el => window.scrollBy(0, el.getBoundingClientRect().top - innerHeight * 0.3))
        await expect(lastHeading).toHaveCSS('opacity', '1')
      }
    })
  }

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

  for (const height of [900, 720]) {
    test(`club drawings and text settle as soon as the section fills a ${height}px window`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height })
      const original = await page.locator('article pre').allTextContents()
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await page.evaluate(() => scrollTo({ top: document.querySelector<HTMLElement>('#clubs')!.offsetTop, behavior: 'instant' }))
      await page.waitForTimeout(900)
      expect(await page.locator('article pre').allTextContents()).toEqual(original)
      expect(await page.locator('#clubs *').evaluateAll(elements => elements.filter(element => {
        const { opacity, transform } = getComputedStyle(element)
        return Number(opacity) < 1 || (!new DOMMatrix(transform).isIdentity && !element.matches('.node'))
      }).length)).toBe(0)
    })
  }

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

for (const width of [320, 390, 1440]) {
  test(`Gymkhana wires reach both edges and boards sit between masts at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.reload()
    await page.evaluate(() => document.fonts.ready)
    const layout = await page.locator('#gymkhana').evaluate(section => {
      const bounds = section.getBoundingClientRect()
      const guide = getComputedStyle(section, '::before')
      const guideX = bounds.left + parseFloat(guide.left)
      const textRange = document.createRange()
      const textBounds = (element: Element) => {
        textRange.selectNodeContents(element)
        const { left, right } = textRange.getBoundingClientRect()
        return { left, right }
      }
      const artworkBounds = (selector: string) => [...section.querySelectorAll(selector)]
        .map(element => element.getBoundingClientRect())
        .filter(rect => rect.width > 0 && rect.height > 0)
        .map(({ left, right }) => ({ left, right }))
      const masts = artworkBounds('.poles use').sort((a, b) => a.left - b.left)
      const wires = artworkBounds('.poles > g > path')
      const boards = Array.from(section.querySelectorAll('.directory h3'), heading =>
        [...heading.parentElement!.querySelectorAll('h3, li')].map(textBounds))
      return {
        guideRight: guideX + parseFloat(guide.borderLeftWidth),
        firstText: Math.min(...[...section.querySelectorAll('.label, h2, p, h3, li')].map(element => textBounds(element).left)),
        left: bounds.left,
        right: bounds.right,
        sectionWidth: bounds.width,
        masts,
        wires,
        boards,
      }
    })
    expect(layout.wires.length).toBeGreaterThan(0)
    for (const wire of layout.wires) {
      expect(wire.left).toBeLessThanOrEqual(layout.left + 0.5)
      expect(wire.right).toBeGreaterThanOrEqual(layout.right - 0.5)
    }
    expect(layout.masts).toHaveLength(width === 1440 ? 5 : 3)
    expect(layout.masts[0].left).toBeGreaterThan(layout.guideRight)
    expect(layout.firstText).toBeGreaterThan(layout.guideRight)
    expect(layout.boards).toHaveLength(4)
    const mastCenters = layout.masts.map(({ left, right }) => (left + right) / 2)
    for (const [index, board] of layout.boards.entries()) {
      const column = index % (mastCenters.length - 1)
      const left = mastCenters[column]
      const right = mastCenters[column + 1]
      if (width === 1440) expect(right - left).toBeLessThan(layout.sectionWidth / 4 - 10)
      for (const text of board) {
        expect(text.left).toBeGreaterThan(left)
        expect(text.right).toBeLessThan(right)
        expect(Math.abs((text.left + text.right) / 2 - (left + right) / 2)).toBeLessThan(2)
      }
    }
  })
}

test('terminal handles typed commands, literal markup and clearing history', async ({ page }) => {
  const input = page.getByRole('textbox', { name: 'Terminal command' })
  const log = page.getByRole('log')
  for (const [command, result] of [
    ['  CAT   clubs/*  ', 'competitive programming'],
    ['events', 'From Boot to Shell'],
    ['contact', 'write to the board'],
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
    const overflowing = await page.locator('html, h1, h2, h3, a:not(.connection), [role="log"]').evaluateAll(elements =>
      elements.filter(element => element.scrollWidth > element.clientWidth + 1 ||
        element.getBoundingClientRect().right > innerWidth + 1 ||
        element.getBoundingClientRect().left < -1).map(element => element.id || element.tagName)
    )
    expect(overflowing).toEqual([])
  })
}

for (const width of [320, 390, 768, 800]) {
  test.describe(`touch layout at ${width}px`, () => {
    test.use({ viewport: { width, height: 850 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' })

    test('cable dots stay clear of each other, or give way on phones', async ({ page }) => {
      if (width <= 768) return expect(page.getByRole('banner').getByRole('link')).toHaveCount(2)
      await page.evaluate(() => document.fonts.ready)
      const nodes = page.locator('.connection')
      const boxes = []
      for (const name of ['Programming Club', 'Mavericks, the Machine Learning Society', 'Technocrats', 'GDG on Campus', ...boardNames]) {
        const node = page.getByRole('banner').getByRole('link', { name, exact: true })
        const box = (await node.boundingBox())!
        expect(box.x).toBeGreaterThanOrEqual(0)
        boxes.push({ x: box.x + box.width / 2, y: box.y + box.height / 2 })
      }
      await expect(nodes).toHaveCount(10)
      for (const [i, a] of boxes.entries()) {
        for (const b of boxes.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(44)
      }
    })

    test('hero and club links have comfortable touch targets', async ({ page }) => {
      const links = page.locator('.welcome a, .connection, .links a, .pages a, .directory a')
      for (const link of await links.filter({ visible: true }).all()) {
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
