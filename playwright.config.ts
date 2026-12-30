import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { defineConfig } from '@playwright/test'

const site = 'http://127.0.0.1:4173'
const server = 'http://127.0.0.1:4174'

// "site" tests the static export. "admin" tests the server build on an empty database.
export default defineConfig({
  testDir: 'tests',
  projects: [
    { name: 'site', testIgnore: ['admin.spec.ts', 'registration.spec.ts', 'inbox.spec.ts', 'compiler.spec.ts'], use: { baseURL: site } },
    { name: 'admin', testMatch: 'admin.spec.ts', use: { baseURL: server } },
    // Shares the admin database, so it waits its turn.
    { name: 'registration', testMatch: 'registration.spec.ts', dependencies: ['admin'], use: { baseURL: server } },
    { name: 'inbox', testMatch: 'inbox.spec.ts', dependencies: ['registration'], use: { baseURL: server } },
    { name: 'compiler', testMatch: 'compiler.spec.ts', use: { baseURL: server } },
  ],
  webServer: [
    { command: 'pnpm preview', url: site },
    {
      command: 'pnpm start --hostname 127.0.0.1 --port 4174',
      url: server + '/admin',
      env: {
        ADMIN_PASSWORD: 'correct horse battery',
        DATABASE_URL: `file:${join(tmpdir(), `board-test-${process.pid}-${Date.now()}`, 'site.db')}`,
        INSECURE_COOKIES: '1',
        // The stand-in runner inside compiler.spec.ts.
        COMPILER_URL: 'http://127.0.0.1:4175',
        COMPILER_KEY: 'test-runner-key',
      },
    },
  ],
})
