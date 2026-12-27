import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { defineConfig } from '@playwright/test'

const site = 'http://127.0.0.1:4173'
const server = 'http://127.0.0.1:4174'

// "site" tests the static export. "admin" tests the server build on an empty database.
export default defineConfig({
  testDir: 'tests',
  projects: [
    { name: 'site', testIgnore: 'admin.spec.ts', use: { baseURL: site } },
    { name: 'admin', testMatch: 'admin.spec.ts', use: { baseURL: server } },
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
      },
    },
  ],
})
