import { createClient } from '@libsql/client'
import { expect, test, type APIRequestContext } from '@playwright/test'
import { answer, studentSignIn } from './student'

const link = { title: 'One a week', author: 'Test Author', topic: 'Mavericks', summary: 'Short.', url: 'https://example.com/post', body: '' }
const send = (request: APIRequestContext, form = link) => request.post('/api/writeups', { form })
const editor = async (request: APIRequestContext) =>
  expect((await request.post('/api/session', { data: { password: 'correct horse battery' } })).ok()).toBe(true)

test('a draft survives the trip to Google and is sent under the verified email', async ({ page }) => {
  await page.goto('/writeups#join')
  const form = page.locator('#join')
  await expect(form.getByRole('button', { name: 'send it to the editors' })).toHaveCount(0)
  await form.getByLabel('Title').fill('Kept across the trip')
  await form.getByLabel('Topic').selectOption('Technocrats')
  await form.getByLabel('what is it about?').fill('A long draft.')
  await form.getByLabel('Or write it here').fill('First line.\n\nSecond line.')

  let asked = ''
  // Playwright cannot catch a redirect, so the page makes the jump. Nothing reaches the real Google.
  await page.route('**/api/google', async route => {
    const { location, ...headers } = (await route.fetch({ maxRedirects: 0 })).headers()
    return route.fulfill({ headers: { ...headers, 'content-type': 'text/html' }, body: `<script>location.replace(${JSON.stringify(location)})</script>` })
  })
  await page.route('https://accounts.google.com/**', route => {
    asked = route.request().url()
    return route.fulfill({ contentType: 'text/html', body: `<a href="${new URL(answer(asked, 'draft'), 'http://127.0.0.1:4174').href.replaceAll('&', '&amp;')}">Test student</a>` })
  })
  await form.getByRole('link', { name: 'Sign in with Google to send' }).click()
  await page.getByRole('link', { name: 'Test student' }).click()
  await expect(page).toHaveURL('/writeups#join')
  const query = new URL(asked).searchParams
  expect(query.get('scope')).toBe('openid email profile')
  expect(query.get('code_challenge_method')).toBe('S256')
  expect(query.get('redirect_uri')).toBe('http://127.0.0.1:4174/api/google/callback')

  await expect(form).toContainText('signed in as draft@iiitg.ac.in')
  await expect(form.getByLabel('Title')).toHaveValue('Kept across the trip')
  await expect(form.getByLabel('Topic')).toHaveValue('Technocrats')
  await expect(form.getByLabel('Or write it here')).toHaveValue('First line.\n\nSecond line.')
  await expect(form.getByLabel('Your name')).toHaveValue('Test Author')
  await form.getByLabel('Your name').fill('A Pen Name')
  await form.getByRole('button', { name: 'send it to the editors' }).click()
  await expect(form.getByRole('status')).toContainText('once an editor has read it')

  // The next one waits, says until when, and is not lost.
  await form.getByLabel('Title').fill('Too soon')
  await form.getByLabel('what is it about?').fill('Another.')
  await form.getByLabel('Link, if').fill('https://example.com/two')
  await form.getByLabel('Your name').fill('A Pen Name')
  await form.getByRole('button', { name: 'send it to the editors' }).click()
  await expect(form.getByRole('status')).toContainText(/You can send another after \d+ \w+ 20\d\d/)
  await page.reload()
  await expect(form.getByLabel('Title')).toHaveValue('Too soon')
  await page.unroute('**/api/google')
  await form.getByRole('button', { name: 'Sign out' }).click()
  await expect(form.getByRole('link', { name: 'Sign in with Google to send' })).toBeVisible()
  await expect(form.getByLabel('Title')).toHaveValue('Too soon')

  await editor(page.request)
  await page.goto('/admin/writeups')
  await expect(page.getByRole('region', { name: 'Kept across the trip' })).toContainText('From A Pen Name, draft@iiitg.ac.in')
})

test('only verified accounts at the institute get in', async ({ playwright, page }) => {
  const fresh = () => playwright.request.newContext({ baseURL: 'http://127.0.0.1:4174' })
  for (const [name, problem, changes] of [
    ['another domain', 'account', { claims: { hd: 'example.com', email: 'a@example.com' } }],
    ['only the domain claim', 'account', { claims: { email: 'a@example.com' } }],
    ['a subdomain', 'account', { claims: { hd: 'students.iiitg.ac.in', email: 'a@students.iiitg.ac.in' } }],
    ['a lookalike', 'account', { claims: { email: 'a@evil-iiitg.ac.in' } }],
    ['two at signs', 'account', { claims: { email: 'a@iiitg.ac.in@example.com' } }],
    ['no hd', 'account', { claims: { hd: undefined } }],
    ['an unverified email', 'account', { claims: { email_verified: false } }],
    ['a forged signature', 'failed', { forged: true }],
    ['another nonce', 'failed', { claims: { nonce: 'other' } }],
    ['another audience', 'failed', { claims: { aud: 'other-client' } }],
    ['another issuer', 'failed', { claims: { iss: 'https://example.com' } }],
    ['an expired token', 'failed', { claims: { exp: Date.now() / 1000 - 1 } }],
    ['the wrong PKCE proof', 'failed', { challenge: 'other' }],
    ['another state', 'expired', { state: 'other' }],
  ] as [string, string, Parameters<typeof studentSignIn>[2]][]) {
    const visitor = await fresh()
    expect(await studentSignIn(visitor, 'outsider', changes), name).toBe(`/writeups?signin=${problem}#join`)
    expect((await send(visitor)).status(), name).toBe(401)
    await visitor.dispose()
  }

  // A trip works once, and only in the browser that started it.
  const [mine, other] = [await fresh(), await fresh()]
  const { location } = (await mine.get('/api/google', { maxRedirects: 0 })).headers()
  const back = answer(location, 'once')
  expect((await other.get(back, { maxRedirects: 0 })).headers().location).toContain('signin=expired')
  expect((await mine.get(back, { maxRedirects: 0 })).headers().location).toBe('/writeups#join')
  expect((await mine.get(back, { maxRedirects: 0 })).headers().location).toContain('signin=expired')
  await Promise.all([mine.dispose(), other.dispose()])

  await page.goto('/writeups?signin=account#join')
  await expect(page.locator('#join').getByRole('alert')).toContainText('isn’t an IIITG account')
  await expect(page).toHaveURL('/writeups#join')
})

test('a student is not an editor, and a changed cookie is nobody', async ({ page, context }) => {
  await studentSignIn(page.request, 'curious')
  const cookie = (await context.cookies()).find(({ name }) => name === 'board-student')!
  expect(cookie).toMatchObject({ httpOnly: true, sameSite: 'Lax' })
  await context.addCookies([{ ...cookie, name: 'board-session' }])
  for (const path of ['/admin', '/admin/writeups', '/admin/messages', '/admin/registrations']) {
    await page.goto(path)
    await expect(page.getByLabel('Password')).toBeVisible()
  }
  expect((await page.request.delete('/api/writeups', { data: { id: 'x' } })).status()).toBe(401)
  expect((await page.request.put('/api/content', { data: {} })).status()).toBe(401)

  const [value, signature] = cookie.value.split('.')
  const other = Buffer.from(Buffer.from(value, 'base64url').toString().replaceAll('curious', 'someone')).toString('base64url')
  await context.addCookies([{ ...cookie, value: `${other}.${signature}` }])
  expect((await send(page.request)).status()).toBe(401)
})

test('one write-up per account in any 72 hours', async ({ playwright }) => {
  const browsers = await Promise.all(Array.from({ length: 6 }, () => playwright.request.newContext({ baseURL: 'http://127.0.0.1:4174' })))
  for (const browser of browsers) await studentSignIn(browser, 'eager')
  // Mistakes do not use up the turn.
  expect((await send(browsers[0], { ...link, title: '' })).status()).toBe(422)
  const results = await Promise.all(browsers.map(browser => send(browser)))
  expect(results.map(result => result.status()).sort()).toEqual([200, 429, 429, 429, 429, 429])

  // The account counts, not the text of its email.
  await studentSignIn(browsers[1], 'eager', { claims: { email: 'renamed@iiitg.ac.in' } })
  expect((await send(browsers[1])).status()).toBe(429)

  const database = createClient({ url: process.env.BOARD_TEST_DATABASE!, timeout: 5000 })
  const saved = () => database.execute("SELECT id FROM writeups WHERE email = 'eager@iiitg.ac.in'").then(({ rows }) => rows)
  const [{ id }, ...more] = await saved()
  expect(more).toHaveLength(0)
  const admin = await playwright.request.newContext({ baseURL: 'http://127.0.0.1:4174' })
  await editor(admin)
  expect((await admin.delete('/api/writeups', { data: { id } })).status()).toBe(200)
  expect((await send(browsers[0])).status()).toBe(429)

  const sentAgo = (hours: number, seconds: number) => database.execute({
    sql: 'UPDATE writeup_turns SET sent_at = ? WHERE account = ?', args: [new Date(Date.now() - hours * 3_600_000 - seconds * 1000).toISOString(), 'eager'],
  })
  await sentAgo(72, -30)
  expect((await send(browsers[0])).status()).toBe(429)
  await sentAgo(72, 1)
  expect((await send(browsers[0])).status()).toBe(200)
  expect(await saved()).toHaveLength(1)
  database.close()
  await Promise.all([...browsers, admin].map(context => context.dispose()))
})

test('a whole campus can send from one address', async ({ playwright }) => {
  const statuses = []
  for (let i = 0; i < 35; i++) {
    const student = await playwright.request.newContext({ baseURL: 'http://127.0.0.1:4174', extraHTTPHeaders: { 'X-Forwarded-For': '203.0.113.20' } })
    await studentSignIn(student, 'campus-' + i)
    statuses.push((await send(student)).status())
    await student.dispose()
  }
  expect(statuses).toEqual(Array(35).fill(200))
})
