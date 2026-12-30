import { expect, type APIRequestContext } from '@playwright/test'

type Changes = { claims?: Record<string, unknown>, challenge?: string, forged?: boolean, state?: string }

// What Google would send back for this trip, for the stand-in in google.mjs.
export function answer(address: string, sub: string, { claims, challenge, forged, state }: Changes = {}) {
  const asked = new URL(address).searchParams
  const code = Buffer.from(JSON.stringify({
    challenge: challenge ?? asked.get('code_challenge'), forged,
    claims: {
      iss: 'https://accounts.google.com', aud: 'test-client', exp: Date.now() / 1000 + 3600, nonce: asked.get('nonce'),
      sub, email: sub + '@iiitg.ac.in', email_verified: true, hd: 'iiitg.ac.in', name: 'Test Author', ...claims,
    },
  })).toString('base64url')
  return '/api/google/callback?' + new URLSearchParams({ state: state ?? asked.get('state')!, code })
}

// Signs in and returns where the student ends up.
export async function studentSignIn(request: APIRequestContext, sub: string, changes?: Changes) {
  const start = await request.get('/api/google', { maxRedirects: 0 })
  expect(start.status()).toBe(303)
  const back = await request.get(answer(start.headers().location, sub, changes), { maxRedirects: 0 })
  expect(back.status()).toBe(303)
  return back.headers().location
}
