import { expect, test, type APIRequestContext } from '@playwright/test'

test.describe.configure({ mode: 'serial' })

const year = String(new Date().getFullYear() + 1)
const event = { host: 'Technocrats', month: 'March', year, details: '', signup: 'Open', seats: '', closes: '', id: '' }

// Replaces the event list through the admin API and returns it with ids.
async function publish(request: APIRequestContext, events: object[]) {
  expect((await request.post('/api/session', { data: { password: 'correct horse battery' } })).ok()).toBe(true)
  const { content, version } = await (await request.get('/api/content')).json()
  const response = await request.put('/api/content', { data: { version, content: { ...content, events } } })
  expect(response.status()).toBe(200)
  return (await response.json()).content.events as (typeof event & { title: string })[]
}
const register = (request: APIRequestContext, event: string, email: string, name = 'Test Student') =>
  request.post('/api/registrations', { form: { event, name, email } })

test('a student registers in one form and an editor sees and removes them', async ({ page, browser }) => {
  await publish(page.request, [{ ...event, title: 'Robot day', seats: '2' }, { ...event, title: 'Closed talk', signup: 'Closed' }])
  const visitor = await (await browser.newContext()).newPage()
  await visitor.goto('/events')
  await visitor.getByRole('link', { name: 'register', exact: true }).click()
  const form = visitor.locator('#register')
  await expect(form).toContainText('2 places left')
  await expect(form).not.toContainText('Closed talk')
  await form.getByLabel('Name').fill('Test Student')
  await form.getByLabel('Institute email').fill('test.student@gmail.com')
  await form.getByLabel('Institute email').press('Enter')
  await expect(form.getByRole('status')).toHaveText('')
  await form.getByLabel('Institute email').fill('test.student@iiitg.ac.in')
  await form.getByLabel('Institute email').press('Enter')
  await expect(form.getByRole('status')).toHaveText('You’re registered for Robot day.')
  await visitor.reload()
  await expect(form).toContainText('1 place left')

  await visitor.goto('/admin/registrations')
  await expect(visitor.getByLabel('Password')).toBeVisible()
  await expect(visitor.locator('body')).not.toContainText('test.student')

  await page.goto('/admin/registrations')
  await expect(page.getByRole('region', { name: 'Robot day' })).toContainText('1 of 2 registered')
  page.on('dialog', dialog => dialog.accept())
  await page.getByRole('button', { name: 'Remove test.student@iiitg.ac.in' }).click()
  await expect(page.getByRole('region', { name: 'Robot day' })).toContainText('0 of 2 registered')
})

test('simultaneous registrations never pass the limit or repeat a student', async ({ request, page }) => {
  const [small, open] = await publish(request, [{ ...event, title: 'Small', seats: '5' }, { ...event, title: 'Roomy' }])
  const statuses = await Promise.all(Array.from({ length: 40 }, async (_, i) =>
    (await register(request, small.id, `s${i}@iiitg.ac.in`)).status()))
  expect(statuses.filter(status => status === 200)).toHaveLength(5)
  expect(statuses.filter(status => status === 409)).toHaveLength(35)
  const repeats = await Promise.all(Array.from({ length: 20 }, async (_, i) =>
    (await register(request, open.id, i % 2 ? 'same@iiitg.ac.in' : ' SAME@iiitg.ac.in ')).status()))
  expect(new Set(repeats)).toEqual(new Set([200]))

  // The request fixture holds the session, the page does not.
  expect((await page.request.delete('/api/registrations', { data: { event: small.id, all: true } })).status()).toBe(401)
  expect((await request.delete('/api/registrations', { data: { event: small.id } })).status()).toBe(400)
  expect(await (await request.delete('/api/registrations', { data: { event: open.id, all: true } })).json()).toEqual({ removed: 1 })
  expect(await (await request.delete('/api/registrations', { data: { event: small.id, all: true } })).json()).toEqual({ removed: 5 })
})

test('closed, finished, unknown and invalid registrations are refused', async ({ request }) => {
  const events = await publish(request, [
    { ...event, title: 'Closed', signup: 'Closed' },
    { ...event, title: 'Too late', closes: '2024-01-01T10:00' },
    { ...event, title: 'Finished', year: '2024' },
    { ...event, title: 'Open until later', closes: `${year}-01-01T10:00` },
  ])
  for (const id of [...events.slice(0, 3).map(({ id }) => id), 'nothing']) {
    expect((await register(request, id, 'a@iiitg.ac.in')).status()).toBe(409)
  }
  const { id } = events[3]
  expect((await register(request, id, 'a@example.com')).status()).toBe(422)
  expect((await register(request, id, 'a+b@iiitg.ac.in')).status()).toBe(422)
  expect((await register(request, id, 'a@iiitg.ac.in', ' ')).status()).toBe(422)
  expect((await register(request, id, 'a@iiitg.ac.in', 'x'.repeat(3000))).status()).toBe(413)
  const forged = await request.post('/api/registrations', { form: { event: id, name: 'A', email: 'a@iiitg.ac.in' }, headers: { origin: 'https://example.com' } })
  expect(forged.status()).toBe(403)
  expect((await register(request, id, 'a@iiitg.ac.in')).status()).toBe(200)

  // Ids survive edits, so registrations stay with their event.
  const [renamed, copy] = await publish(request, [{ ...events[3], title: 'Renamed' }, { ...events[3], title: 'Copy' }])
  expect(renamed.id).toBe(id)
  expect(copy.id).not.toBe(id)
})

test('content saved before an event had registration fields keeps its events', async ({ request, page }) => {
  await publish(request, [{ ...event, title: 'Still here' }])
  const { fill, contentFields } = await import('../src/content/fields')
  const { defaults } = await import('../src/content/defaults')
  const old = { ...defaults, events: [{ title: 'Old event', host: 'GDG', month: 'May', year: '2026', details: '' }] }
  expect(fill(contentFields, old, defaults)).toMatchObject({ events: [{ title: 'Old event', signup: 'Closed', id: '' }] })
  await page.goto('/events')
  await expect(page.locator('#register')).toContainText('Still here')
})
