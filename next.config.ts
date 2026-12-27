import type { NextConfig } from 'next'

// The server build adds /admin and /api, whose files end in .server.ts(x).
// The default build leaves them out and exports plain files for GitHub Pages.
const server = process.env.SITE_MODE === 'server'

const config: NextConfig = {
  output: server ? undefined : 'export',
  pageExtensions: server ? ['server.tsx', 'server.ts', 'tsx', 'ts'] : ['tsx', 'ts'],
  distDir: server && !process.env.VERCEL ? '.next-server' : '.next',
  serverExternalPackages: ['@libsql/client'],
  basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? '',
  devIndicators: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
}

export default config
