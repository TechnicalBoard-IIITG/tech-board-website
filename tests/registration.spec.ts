import { expect, test, type APIRequestContext } from '@playwright/test'
import { answer, studentSignIn } from './student'

const baseURL = 'http://127.0.0.1:4174'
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
const register = (request: APIRequestContext, event: string, name = 'Test Student') =>
  request.post('/api/registrations', { form: { event, name } })

test('a student registers in one form and an editor sees and removes them', async ({ page, browser }) => {
  await publish(page.request, [{ ...event, title: 'Robot day', seats: '2' }, { ...event, title: 'Closed talk', signup: 'Closed' }])
  const visitor = await (await browser.newContext()).newPage()
  await visitor.goto('/events')
  await visitor.getByRole('link', { name: 'register', exact: true }).click()
  const form = visitor.locator('#register')
  await expect(form).toContainText('2 places left')
  await expect(form).not.toContainText('Closed talk')
  // Nothing to fill in before logging in.
  await expect(form.getByLabel('Name')).toHaveCount(0)
  await expect(form.getByRole('button', { name: 'register' })).toHaveCount(0)
  const login = form.getByRole('link', { name: 'log in to register' })
  const start = await visitor.request.get((await login.getAttribute('href'))!, { maxRedirects: 0 })
  await visitor.goto(answer(start.headers().location, 'test.student', { claims: { name: 'Test Student' } }))
  await expect(visitor).toHaveURL('/events#register')
  await expect(form).toContainText('registered as test.student@iiitg.ac.in')
  await expect(form.getByLabel('Name')).toHaveValue('Test Student')
  await form.getByRole('button', { name: 'register' }).click()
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

test('only the logged-in account is registered, whatever the form says', async ({ request, playwright }) => {
  const [{ id }] = await publish(request, [{ ...event, title: 'Verified' }])
  // Nobody, and an editor who is not a student.
  const visitor = await playwright.request.newContext({ baseURL })
  expect((await register(visitor, id)).status()).toBe(401)
  expect((await register(request, id)).status()).toBe(401)
  // An account outside the institute.
  expect(await studentSignIn(visitor, 'outsider', { claims: { hd: 'example.com', email: 'a@example.com' } })).toContain('signin=account')
  expect((await register(visitor, id)).status()).toBe(401)

  await studentSignIn(visitor, 'real', { claims: { email: 'Real@iiitg.ac.in' } })
  const response = await visitor.post('/api/registrations', { form: { event: id, name: 'Real', email: 'friend@iiitg.ac.in' } })
  expect(response.status()).toBe(200)
  expect(await (await request.delete('/api/registrations', { data: { event: id, email: 'friend@iiitg.ac.in' } })).json()).toEqual({ removed: 0 })
  expect(await (await request.delete('/api/registrations', { data: { event: id, email: 'real@iiitg.ac.in' } })).json()).toEqual({ removed: 1 })
  await visitor.dispose()
})

test('simultaneous registrations never pass the limit or repeat a student', async ({ request, page, playwright }) => {
  const [small, open] = await publish(request, [{ ...event, title: 'Small', seats: '5' }, { ...event, title: 'Roomy' }])
  const students = await Promise.all(Array.from({ length: 40 }, async (_, i) => {
    const student = await playwright.request.newContext({ baseURL })
    await studentSignIn(student, 's' + i)
    return student
  }))
  const statuses = await Promise.all(students.map(async student => (await register(student, small.id)).status()))
  expect(statuses.filter(status => status === 200)).toHaveLength(5)
  expect(statuses.filter(status => status === 409)).toHaveLength(35)
  const repeats = await Promise.all(Array.from({ length: 20 }, async () => (await register(students[0], open.id)).status()))
  expect(new Set(repeats)).toEqual(new Set([200]))
  await Promise.all(students.map(student => student.dispose()))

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
  await studentSignIn(request, 'a')
  for (const id of [...events.slice(0, 3).map(({ id }) => id), 'nothing']) {
    expect((await register(request, id)).status()).toBe(409)
  }
  const { id } = events[3]
  expect((await register(request, id, ' ')).status()).toBe(422)
  expect((await register(request, id, 'x'.repeat(3000))).status()).toBe(413)
  const forged = await request.post('/api/registrations', { form: { event: id, name: 'A' }, headers: { origin: 'https://example.com' } })
  expect(forged.status()).toBe(403)
  expect((await register(request, id)).status()).toBe(200)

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
