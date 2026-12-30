import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'

const name = 'board-session'
const hours = 12
const attempts = new Map<string, { count: number, until: number }>()

const password = () => process.env.ADMIN_PASSWORD ?? ''
export const canSignIn = () => password().length >= 12

const digest = (value: string) => createHash('sha256').update(value).digest()
export const equal = (a: string, b: string) => timingSafeEqual(digest(a), digest(b))
// Keyed by the password, so changing it signs everyone out.
const sign = (value: string) => createHmac('sha256', 'session:' + password()).update(value).digest('base64url')

export const cookie = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production' && process.env.INSECURE_COOKIES !== '1',
  path: '/',
})

export async function signedIn() {
  if (!canSignIn()) return false
  const [expires, signature] = ((await cookies()).get(name)?.value ?? '').split('.')
  return Boolean(signature) && equal(signature, sign(expires)) && Number(expires) > Date.now()
}

// Ten wrong passwords pause sign-in from that address for 15 minutes.
export function paused(address: string) {
  const record = attempts.get(address)
  if (record && record.until < Date.now()) attempts.delete(address)
  return (attempts.get(address)?.count ?? 0) >= 10
}

export async function signIn(attempt: string, address: string) {
  if (!equal(attempt, password())) {
    if (attempts.size > 5000) attempts.clear()
    attempts.set(address, { count: (attempts.get(address)?.count ?? 0) + 1, until: Date.now() + 15 * 60_000 })
    return false
  }
  attempts.delete(address)
  const expires = String(Date.now() + hours * 3_600_000)
  ;(await cookies()).set(name, `${expires}.${sign(expires)}`, {
    ...cookie(),
    sameSite: 'strict',
    maxAge: hours * 3600,
  })
  return true
}

export async function signOut() {
  (await cookies()).delete(name)
}

// The nearest proxy adds the last address. Earlier ones can be made up.
export const address = (request: Request) => request.headers.get('x-forwarded-for')?.split(',').at(-1)!.trim() ?? 'local'

// Browsers send Origin on every write. Reject writes started by another site.
export function sameOrigin(request: Request) {
  const origin = request.headers.get('origin')
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  return !origin || (URL.canParse(origin) && new URL(origin).host === host)
}
