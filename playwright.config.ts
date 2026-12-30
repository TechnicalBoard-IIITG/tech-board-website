import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { defineConfig } from '@playwright/test'

const site = 'http://127.0.0.1:4173'
const server = 'http://127.0.0.1:4174'
// Kept in the environment, so the tests open the same file.
process.env.BOARD_TEST_DATABASE ??= `file:${join(tmpdir(), `board-test-${process.pid}-${Date.now()}`, 'site.db')}`

// "site" tests the static export. "admin" tests the server build on an empty database.
export default defineConfig({
  testDir: 'tests',
  projects: [
    { name: 'site', testIgnore: ['admin.spec.ts', 'registration.spec.ts', 'inbox.spec.ts', 'writeups.spec.ts', 'login.spec.ts', 'compiler.spec.ts'], use: { baseURL: site } },
    { name: 'admin', testMatch: 'admin.spec.ts', use: { baseURL: server } },
    // Shares the admin database, so it waits its turn.
    { name: 'registration', testMatch: 'registration.spec.ts', dependencies: ['admin'], use: { baseURL: server } },
    { name: 'inbox', testMatch: 'inbox.spec.ts', dependencies: ['registration'], use: { baseURL: server } },
    { name: 'writeups', testMatch: ['writeups.spec.ts', 'login.spec.ts'], dependencies: ['inbox'], use: { baseURL: server } },
    { name: 'compiler', testMatch: 'compiler.spec.ts', use: { baseURL: server } },
  ],
  webServer: [
    { command: 'pnpm preview', url: site },
    {
      command: 'pnpm start --hostname 127.0.0.1 --port 4174',
      url: server + '/admin',
      env: {
        ADMIN_PASSWORD: 'correct horse battery',
        DATABASE_URL: process.env.BOARD_TEST_DATABASE,
        INSECURE_COOKIES: '1',
        // The stand-in for Google.
        GOOGLE_CLIENT_ID: 'test-client',
        GOOGLE_CLIENT_SECRET: 'test-secret',
        SITE_URL: server,
        NODE_OPTIONS: `--import=${pathToFileURL(resolve('tests/google.mjs'))}`,
        // The stand-in runner inside compiler.spec.ts.
        COMPILER_URL: 'http://127.0.0.1:4175',
        COMPILER_KEY: 'test-runner-key',
      },
    },
  ],
})
