import { expect, test, type Page } from '@playwright/test'

test.describe.configure({ mode: 'serial' })

async function signIn(page: Page) {
  await page.goto('/admin')
  await page.getByLabel('Password').fill('correct horse battery')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Edit the site' })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible()
}
const save = (page: Page) => page.getByRole('button', { name: 'Save', exact: true }).click()
const status = (page: Page) => page.getByRole('status')

test('only a signed-in editor can write or read old versions', async ({ page, request }) => {
  const { content, version } = await (await request.get('/api/content')).json()
  expect((await request.put('/api/content', { data: { content, version } })).status()).toBe(401)
  expect((await request.get('/api/content?version=1')).status()).toBe(401)
  await page.goto('/admin')
  await page.getByLabel('Password').fill('wrong password')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page.getByText('Wrong password.')).toBeVisible()
  await signIn(page)
  const forged = await page.request.put('/api/content', { data: { content, version }, headers: { origin: 'https://example.com' } })
  expect(forged.status()).toBe(403)
})

test('coordinators, the event queue and cards change on the site', async ({ page }) => {
  await signIn(page)
  await page.getByRole('button', { name: 'Add coordinator', exact: true }).click()
  await page.getByRole('group', { name: 'Coordinator 1' }).getByLabel('Name').fill('Test Coordinator')
  const event = page.getByRole('group', { name: 'Event 1' })
  await event.getByLabel('Event', { exact: true }).fill('Winter contest')
  await event.getByLabel('Date and room').fill('9 January, Lab 2')
  await page.getByRole('button', { name: 'Resource cards', exact: true }).click()
  await page.getByRole('group', { name: 'Card 18' }).getByLabel('Address').fill('https://example.com/slides')
  await save(page)
  await expect(status(page)).toHaveText('Saved. The site shows it now.')

  await page.goto('/programming')
  await expect(page.locator('#join')).toContainText('Test Coordinator')
  await expect(page.locator('#queue li').first()).toContainText('Winter contest9 January, Lab 2')
  await page.goto('/')
  await expect(page.locator('#contact dl')).toContainText('Programming ClubTest Coordinator')
  await page.goto('/team')
  await expect(page.locator('.camera').filter({ hasText: 'Test Coordinator' })).toContainText('Programming Club')
  await page.goto('/resources')
  await expect(page.locator('#stock').getByRole('link', { name: 'Workshop slides' })).toHaveAttribute('href', 'https://example.com/slides')
})

test('new events reach the television and projects take a window', async ({ page }) => {
  await signIn(page)
  await page.getByRole('button', { name: 'Events', exact: true }).click()
  await page.getByRole('button', { name: 'Add event', exact: true }).click()
  const event = page.getByRole('group', { name: 'Event 5' })
  await event.getByLabel('Event', { exact: true }).fill('Line follower workshop')
  await event.getByLabel('Club or host').fill('Technocrats')
  await event.getByLabel('Month').selectOption('March')
  await page.getByRole('button', { name: 'Projects', exact: true }).click()
  await page.getByRole('button', { name: 'Add project', exact: true }).click()
  await page.getByLabel('Name').fill('Test robot')
  await page.getByLabel('One line about it').fill('It walks')
  await page.getByLabel('Club').selectOption('Technocrats')
  await page.getByLabel('Made by').fill('Two students')
  await page.getByLabel('Year').fill('2026')
  await save(page)
  await expect(status(page)).toHaveText('Saved. The site shows it now.')

  await page.goto('/events')
  await page.getByRole('button', { name: 'March, 1 event' }).click()
  await expect(page.getByRole('status')).toContainText('Line follower workshop')
  await expect(page.getByRole('status')).toContainText('year to be announced')
  await expect(page.locator('#log')).not.toContainText('Line follower workshop')
  await page.goto('/projects')
  await expect(page.locator('#floor-3 figure').first()).toContainText('It walks')
})

test('Instagram and other links reach the homepage, Team and club pages', async ({ page }) => {
  const added = [
    { section: 'Homepage and contact', add: 'Add link', group: 'Link 1', label: 'Board on Instagram', url: 'https://www.instagram.com/board.example/', pages: ['/', '/team'] },
    ...[['Programming Club', '/programming'], ['Mavericks', '/mavericks'], ['Technocrats', '/technocrats'], ['GDG on Campus', '/gdg']].map(([section, path]) =>
      ({ section, add: 'Add link', group: section === 'Technocrats' ? 'Link 3' : 'Link 2', label: section + ' on Instagram', url: 'https://www.instagram.com' + path + '.example/', pages: ['/', path] })),
  ]
  // Nothing to show until there is a link.
  await page.goto('/team')
  await expect(page.locator('.elsewhere')).toHaveCount(0)
  await signIn(page)
  for (const { section, add, group, label, url } of added) {
    await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: section, exact: true }).click()
    await page.getByRole('button', { name: add, exact: true }).click()
    const link = page.getByRole('group', { name: group, exact: true })
    await link.getByLabel('Label').fill(label)
    await link.getByLabel('Address').fill(url)
  }
  await save(page)
  await expect(status(page)).toHaveText('Saved. The site shows it now.')
  for (const { label, url, pages } of added) for (const path of pages) {
    await page.goto(path)
    const link = page.getByRole('link', { name: label, exact: true })
    await expect(link).toBeVisible()
    await expect(link).toHaveAttribute('href', url)
  }
})

test('mistakes are explained and never saved', async ({ page }) => {
  await signIn(page)
  await page.getByRole('button', { name: 'Homepage and contact', exact: true }).click()
  await page.getByLabel('Postal address').fill('')
  await page.getByRole('button', { name: 'Entropy', exact: true }).click()
  await page.getByRole('group', { name: 'Link 1' }).getByLabel('Address').fill('javascript:alert(1)')
  await save(page)
  await expect(status(page)).toHaveText('Not saved. 2 fields need fixing.')
  await expect(page.getByLabel('Address').first()).toBeFocused()

  const { content, version } = await (await page.request.get('/api/content')).json()
  content.entropy.links[0].url = 'javascript:alert(1)'
  const response = await page.request.put('/api/content', { data: { content, version } })
  expect(response.status()).toBe(422)
  expect((await response.json()).errors).toEqual({ 'entropy.links.0.url': 'Enter a full address starting with https://' })
})

test('two editors cannot overwrite each other, and old versions can return', async ({ page, context }) => {
  await signIn(page)
  const other = await context.newPage()
  await other.goto('/admin')
  await page.getByRole('button', { name: 'Entropy', exact: true }).click()
  await page.getByLabel('Next edition').fill('October 2027')
  await save(page)
  await expect(status(page)).toContainText('Saved')

  await other.getByRole('button', { name: 'Entropy', exact: true }).click()
  await other.getByLabel('Next edition').fill('Never')
  await save(other)
  await expect(status(other)).toContainText('Someone else saved')

  await page.getByLabel('Earlier versions').selectOption('1')
  await expect(status(page)).toContainText('Loaded version 1')
  await expect(page.getByLabel('Next edition')).toHaveValue('')
  await save(page)
  await expect(status(page)).toContainText('Saved')
  await page.goto('/')
  await expect(page.locator('#entropy strong')).toHaveText('next: To be announced')
})

test('signing out ends the session', async ({ page }) => {
  await signIn(page)
  await page.getByRole('button', { name: 'Sign out', exact: true }).click()
  await expect(page.getByLabel('Password')).toBeVisible()
})
