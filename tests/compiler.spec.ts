import { createServer, type Server } from 'node:http'
import { expect, test } from '@playwright/test'

// A STAND-IN for the runner: it compiles and runs nothing. It only answers the way
// go-judge does, to test the page and the route. runner/check.ts tests the real one.
let standIn: Server
let answer = { status: 'Accepted', exitStatus: 0, time: 2e6, files: { stdout: '<b>printed</b>', stderr: '' } }
let deleted = 0

test.describe.configure({ mode: 'serial' })
test.beforeAll(async () => {
  standIn = createServer(async (request, response) => {
    if (request.headers.authorization !== 'Bearer test-runner-key') return response.writeHead(401).end()
    if (request.method === 'DELETE') { deleted++; return response.end() }
    let body = ''
    for await (const chunk of request) body += chunk
    const compiling = body.includes('copyOutCached')
    response.setHeader('content-type', 'application/json')
    response.end(JSON.stringify([compiling ? { status: 'Accepted', exitStatus: 0, time: 1e6, files: {}, fileIds: { main: 'F1' } } : answer]))
  })
  await new Promise<void>(done => standIn.listen(4175, '127.0.0.1', done))
})
test.afterAll(() => { standIn.close() })

test('a run shows its result as plain text and leaves nothing behind', async ({ page }) => {
  await page.goto('/programming')
  await page.getByRole('button', { name: 'Run', exact: true }).click()
  const log = page.getByRole('log')
  await expect(log).toContainText('C++  FINISHED  2 ms')
  await expect(log).toContainText('<b>printed</b>')
  await expect(log.locator('b')).toHaveCount(0)
  expect(deleted).toBe(1)
  answer = { ...answer, status: 'Time Limit Exceeded', files: { stdout: 'half', stderr: '' } }
  await page.getByLabel('Code').press('Control+Enter')
  await expect(log).toContainText('OUT OF TIME')
  await expect(log).toContainText('half')
})

test('the route refuses what it should not run', async ({ request }) => {
  const run = (data: object, headers = {}) => request.post('/api/run', { data, headers })
  const good = { language: 'cpp', source: 'int main() {}' }
  expect((await run(good, { origin: 'https://elsewhere.example' })).status()).toBe(403)
  expect((await run({ ...good, language: 'bash' })).status()).toBe(422)
  expect((await run({ ...good, language: '__proto__' })).status()).toBe(422)
  expect((await run({ ...good, source: ' ' })).status()).toBe(422)
  expect((await run({ ...good, input: 5 })).status()).toBe(422)
  expect((await run({ ...good, source: 'x'.repeat(50_001) })).status()).toBe(413)
  expect((await run({ ...good, source: 'x'.repeat(500_000) })).status()).toBe(413)
})

test('a runner that is down says so', async ({ page }) => {
  standIn.closeAllConnections()
  await new Promise(done => standIn.close(done))
  await page.goto('/programming')
  await page.getByRole('button', { name: 'Run', exact: true }).click()
  await expect(page.getByRole('log')).toContainText('The compiler is offline.')
})
