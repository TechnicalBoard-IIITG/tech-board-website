import { expect, test, type Page } from '@playwright/test'

test.describe.configure({ mode: 'serial' })

async function signIn(page: Page) {
  await page.goto('/admin')
  await page.getByLabel('Password').fill('correct horse battery')
  await page.getByRole('button', { name: 'Sign in' }).click()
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
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByText('Wrong password.')).toBeVisible()
  await signIn(page)
  const forged = await page.request.put('/api/content', { data: { content, version }, headers: { origin: 'https://example.com' } })
  expect(forged.status()).toBe(403)
})

test('coordinators, the event queue and cards change on the site', async ({ page }) => {
  await signIn(page)
  await page.getByRole('button', { name: 'Add coordinator' }).click()
  await page.getByLabel('Name 1').first().fill('Test Coordinator')
  const event = page.getByRole('group', { name: 'Event 1' })
  await event.getByLabel('Event', { exact: true }).fill('Winter contest')
  await event.getByLabel('Date and room').fill('9 January, Lab 2')
  await page.getByRole('button', { name: 'Resource cards' }).click()
  await page.getByRole('group', { name: 'Card 18' }).getByLabel('Address').fill('https://example.com/slides')
  await save(page)
  await expect(status(page)).toHaveText('Saved. The site shows it now.')

  await page.goto('/programming')
  await expect(page.locator('#join')).toContainText('Test Coordinator')
  await expect(page.locator('#queue li').first()).toContainText('Winter contest9 January, Lab 2')
  await page.goto('/')
  await expect(page.locator('#contact dl')).toContainText('Programming ClubTest Coordinator')
  await page.goto('/resources')
  await page.getByRole('button', { name: /Made here/ }).click()
  await expect(page.getByRole('link', { name: /Workshop slides/ })).toHaveAttribute('href', 'https://example.com/slides')
})

test('mistakes are explained and never saved', async ({ page }) => {
  await signIn(page)
  await page.getByRole('button', { name: 'Homepage and contact' }).click()
  await page.getByLabel('Email').fill('not an email')
  await page.getByRole('button', { name: 'Entropy' }).click()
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
  await page.getByRole('button', { name: 'Entropy' }).click()
  await page.getByLabel('Next edition').fill('October 2027')
  await save(page)
  await expect(status(page)).toContainText('Saved')

  await other.getByRole('button', { name: 'Entropy' }).click()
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
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page.getByLabel('Password')).toBeVisible()
})
