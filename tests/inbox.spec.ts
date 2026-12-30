import { expect, test, type APIRequestContext } from '@playwright/test'
import { studentSignIn } from './student'

test.describe.configure({ mode: 'serial' })

const signIn = async (request: APIRequestContext) =>
  expect((await request.post('/api/session', { data: { password: 'correct horse battery' } })).ok()).toBe(true)

const article = { title: 'Why the loss went up', author: 'Test Author', topic: 'Mavericks', summary: 'It was the scheduler.', url: '', body: 'First line.' }
const letter = { to: 'Mavericks', about: 'A question', name: 'Test Person', email: 'person@example.com', message: 'Hello\nthere' }

test('a write-up is public only while an editor has it published', async ({ page, browser }) => {
  const visitor = await (await browser.newContext()).newPage()
  const email = 'author@iiitg.ac.in'
  await studentSignIn(visitor.request, 'author')
  await visitor.goto('/writeups')
  const form = visitor.locator('#join')
  await form.getByLabel('Title').fill(article.title)
  await form.getByLabel('Topic').selectOption('Mavericks')
  await form.getByLabel('Your name').fill(article.author)
  await form.getByLabel('what is it about?').fill(article.summary)
  await form.getByRole('button', { name: 'send it to the editors' }).click()
  await expect(form.getByRole('status')).toHaveText('Article: Write an article or add a link.')
  await form.getByLabel('Or write it here').fill([
    '## What I tried', '- one', '- `two`', '', '1. first', '', '**strong** and [docs](https://example.com/docs)', '',
    '<img src=x onerror="document.title=1"> [bad](javascript:alert(1)) [worse](data:text/html,x)', '', '```', '<b>code</b>', '```',
  ].join('\n'))
  await form.getByRole('button', { name: 'send it to the editors' }).click()
  await expect(form.getByRole('status')).toContainText('once an editor has read it')
  await expect(form.getByLabel('Title')).toHaveValue('')
  await visitor.reload()
  await expect(visitor.locator('#sheets')).not.toContainText(article.title)
  await visitor.goto('/admin/writeups')
  await expect(visitor.getByLabel('Password')).toBeVisible()
  await expect(visitor.locator('body')).not.toContainText(email)

  await signIn(page.request)
  page.on('dialog', dialog => dialog.accept())
  await page.goto('/admin/writeups')
  const entry = page.getByRole('region', { name: article.title })
  await expect(entry).toContainText(email)
  await entry.getByLabel('Summary').fill('Edited by the board.')
  await entry.getByRole('button', { name: 'Publish' }).click()
  await expect(entry).toContainText('published.')

  await visitor.goto('/writeups')
  await expect(visitor.locator('#sheets')).toContainText('Edited by the board.')
  await visitor.getByRole('link', { name: article.title }).click()
  await expect(visitor.getByRole('heading', { level: 1 })).toHaveText(article.title)
  const words = visitor.locator('.words')
  await expect(words.getByRole('heading', { name: 'What I tried' })).toBeVisible()
  await expect(words.locator('ul li')).toHaveCount(2)
  await expect(words.locator('strong')).toHaveText('strong')
  await expect(words.locator('pre')).toHaveText('<b>code</b>')
  expect(await words.locator('a').evaluateAll(all => all.map(el => el.getAttribute('href')))).toEqual(['https://example.com/docs'])
  await expect(words.locator('img, script, b')).toHaveCount(0)
  const address = visitor.url()
  await visitor.request.delete('/api/google')
  for (const path of [address, '/writeups']) expect(await (await visitor.request.get(path)).text()).not.toContain(email)

  await page.reload()
  await entry.getByRole('button', { name: 'Unpublish' }).click()
  await expect(entry).toContainText('unpublished.')
  expect((await visitor.request.get(address)).status()).toBe(404)
  await entry.getByRole('button', { name: 'Delete' }).click()
  await expect(entry).toHaveCount(0)
})

test('a rejected write-up stays off the site', async ({ page }) => {
  await studentSignIn(page.request, 'rejected')
  expect((await page.request.post('/api/writeups', { form: { ...article, title: 'Rejected one', body: '', url: 'https://example.com/post' } })).status()).toBe(200)
  await signIn(page.request)
  await page.goto('/admin/writeups')
  const entry = page.getByRole('region', { name: 'Rejected one' })
  await entry.getByRole('button', { name: 'Reject' }).click()
  await expect(entry).toContainText('rejected.')
  await page.goto('/writeups')
  await expect(page.locator('#sheets')).not.toContainText('Rejected one')
})

test('a letter reaches the inbox and can be handled and deleted', async ({ page, browser }) => {
  const visitor = await (await browser.newContext()).newPage()
  await visitor.goto('/team?to=Mavericks&about=A+question#join')
  const form = visitor.locator('#join')
  await form.getByLabel('from:').fill(letter.name)
  await form.getByLabel('reply to:').fill(letter.email)
  await form.getByLabel('message:').fill(letter.message)
  await form.getByRole('button', { name: 'send the letter' }).click()
  await expect(form.getByRole('status')).toContainText('Sent.')
  await visitor.goto('/admin/messages')
  await expect(visitor.getByLabel('Password')).toBeVisible()
  await expect(visitor.locator('body')).not.toContainText(letter.email)

  await signIn(page.request)
  page.on('dialog', dialog => dialog.accept())
  await page.goto('/admin/messages')
  const entry = page.getByRole('region', { name: 'A question, from Test Person' })
  await expect(entry).toContainText('For Mavericks. From Test Person, person@example.com')
  await entry.getByRole('button', { name: 'Mark handled' }).click()
  await expect(entry).toContainText('handled')
  await entry.getByRole('button', { name: 'Mark as new' }).click()
  await expect(entry.getByRole('button', { name: 'Mark handled' })).toBeVisible()
  await entry.getByRole('button', { name: 'Delete' }).click()
  await expect(entry).toHaveCount(0)
})

test('forms refuse bad input, other sites and visitors who edit', async ({ request, page }) => {
  expect((await request.post('/api/writeups', { form: article })).status()).toBe(401)
  await studentSignIn(request, 'careless')
  const post = (path: string, form: Record<string, string>, headers = {}) => request.post(path, { form, headers })
  for (const [path, form] of [
    ['/api/writeups', { ...article, url: 'javascript:alert(1)', body: '' }],
    ['/api/writeups', { ...article, url: 'https://example.com' }],
    ['/api/writeups', { ...article, topic: 'Made up' }],
    ['/api/writeups', { ...article, title: 'x'.repeat(121) }],
    ['/api/writeups', { ...article, body: 'x'.repeat(20_001) }],
    ['/api/messages', { ...letter, to: 'Made up' }],
    ['/api/messages', { ...letter, message: '' }],
    ['/api/messages', { ...letter, message: 'x'.repeat(3001) }],
  ] as [string, Record<string, string>][]) expect((await post(path, form)).status(), JSON.stringify(form).slice(0, 200)).toBe(422)
  expect((await post('/api/writeups', { ...article, body: 'x'.repeat(200_000) })).status()).toBe(413)
  for (const [path, form] of [['/api/writeups', article], ['/api/messages', letter]] as [string, Record<string, string>][]) {
    expect((await post(path, form, { Origin: 'https://example.com' })).status()).toBe(403)
    // The hidden field looks like success but stores nothing.
    expect((await post(path, { ...form, fax: '1' })).status()).toBe(200)
    for (const method of ['PUT', 'DELETE']) {
      expect((await request.fetch(path, { method, data: { id: 'x', handled: true, status: 'published', writeup: article } })).status()).toBe(401)
    }
    expect((await request.get(path)).status()).toBe(405)
  }
  await signIn(page.request)
  await page.goto('/admin/messages')
  await expect(page.locator('main')).toContainText('Nobody has written yet.')
  await page.goto('/admin/writeups')
  await expect(page.getByRole('region', { name: article.title })).toHaveCount(0)
  expect((await page.request.put('/api/writeups', { data: { id: 'x', status: 'published', writeup: { ...article, body: '', url: 'data:text/html,x' } } })).status()).toBe(422)
  expect((await page.request.put('/api/writeups', { data: { id: 'x', status: 'public', writeup: article } })).status()).toBe(400)
})

test('one address cannot flood the forms', async ({ request }) => {
  const statuses = []
  for (let i = 0; i < 31; i++) statuses.push((await request.post('/api/messages', { form: letter, headers: { 'X-Forwarded-For': '203.0.113.9' } })).status())
  expect(statuses).toEqual([...Array(30).fill(200), 429])
})

test('page text saved in the editor shows on the page', async ({ request, page }) => {
  await signIn(request)
  const { content, version } = await (await request.get('/api/content')).json()
  content.pages.writeups.title = 'new\nheading'
  expect((await request.put('/api/content', { data: { version, content } })).status()).toBe(200)
  await page.goto('/writeups')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('new heading')
})
