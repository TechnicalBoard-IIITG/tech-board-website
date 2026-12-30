import { createHash, createHmac, createPublicKey, randomBytes, verify, type JsonWebKey } from 'node:crypto'
import { cookies } from 'next/headers'
import { cookie, equal } from './admin/session'
import { base, boardPages, boardPath, homePath, type BoardPageId } from './content'

// Google sign-in for students, needed to register for events and send write-ups. It has its own cookie and key, so it never opens /admin.
// Endpoints: https://accounts.google.com/.well-known/openid-configuration
const domain = 'iiitg.ac.in'
const hours = 2
const session = 'board-student'
const trip = 'board-google'

export type Student = { sub: string, email: string, name: string }
export type Problem = 'account' | 'cancelled' | 'expired' | 'failed'

const id = () => process.env.GOOGLE_CLIENT_ID ?? ''
const secret = () => process.env.GOOGLE_CLIENT_SECRET ?? ''

// Google sends people back to exactly this address, over HTTPS unless it is this computer.
function callback() {
  const site = process.env.SITE_URL ?? ''
  if (!URL.canParse(site)) return ''
  const { protocol, hostname, origin } = new URL(site)
  const safe = protocol === 'https:' || (protocol === 'http:' && ['localhost', '127.0.0.1'].includes(hostname))
  return safe ? `${origin}${base}/api/google/callback` : ''
}
export const hasGoogle = () => Boolean(id() && secret() && callback())

const hash = (value: string) => createHash('sha256').update(value).digest('base64url')
// Keyed by Google's secret, so changing it signs every student out.
const sign = (value: string) => createHmac('sha256', 'student:' + secret()).update(value).digest('base64url')
const open = (part = '') => JSON.parse(Buffer.from(part, 'base64url').toString())

// Where sign-in ends. Only these pages can be asked for, so nobody can choose another place to send people.
function ending(from: string, problem: Problem | null) {
  const query = problem ? '?signin=' + problem : ''
  if (from === 'home') return homePath + query
  // Problems show beside the login at the top of the page.
  if (from === 'register') return boardPath('events') + (query || '#register')
  if (boardPages.includes(from as BoardPageId)) return boardPath(from as BoardPageId) + query
  return `${boardPath('writeups')}${query}#join`
}

// Remembers this trip in a cookie, and returns Google's address for it.
export async function start(from: string) {
  const [state, nonce, verifier] = Array.from({ length: 3 }, () => randomBytes(32).toString('base64url'))
  // Lax, because the way back starts on Google's site.
  ;(await cookies()).set(trip, [state, nonce, verifier, /^[a-z]{1,20}$/.test(from) ? from : ''].join('.'), { ...cookie(), sameSite: 'lax', maxAge: 600 })
  return 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
    client_id: id(), redirect_uri: callback(), response_type: 'code', scope: 'openid email profile', state, nonce,
    code_challenge: hash(verifier), code_challenge_method: 'S256',
    // Only a hint to Google. readToken is the real check.
    hd: domain, prompt: 'select_account',
  })
}

async function google(url: string, body?: URLSearchParams) {
  const response = await fetch(url, { method: body ? 'POST' : 'GET', body, cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10_000) })
  if (!response.ok) throw new Error(`Google answered ${response.status}.`)
  return response.json()
}

// Throws unless Google signed this token for this site and this trip. Returns null for people outside the institute.
async function readToken(token: string, nonce: string): Promise<Student | null> {
  const [head, body, signature] = token.split('.')
  const { alg, kid } = open(head)
  const { keys } = await google('https://www.googleapis.com/oauth2/v3/certs') as { keys: (JsonWebKey & { kid: string })[] }
  const key = keys.find(key => key.kid === kid)
  if (alg !== 'RS256' || !key || !verify('sha256', Buffer.from(`${head}.${body}`), createPublicKey({ key, format: 'jwk' }), Buffer.from(signature ?? '', 'base64url'))) {
    throw new Error('The signature is wrong.')
  }
  const { iss, aud, exp, nonce: sent, sub, email, email_verified, hd, name } = open(body)
  if (!['https://accounts.google.com', 'accounts.google.com'].includes(iss)) throw new Error('The issuer is wrong.')
  if (aud !== id()) throw new Error('The audience is wrong.')
  if (typeof exp !== 'number' || exp * 1000 <= Date.now()) throw new Error('The token has expired.')
  if (sent !== nonce) throw new Error('The nonce is wrong.')
  if (typeof sub !== 'string' || !sub) throw new Error('There is no account id.')
  // Exactly this domain. Subdomains are not let in.
  if (email_verified !== true || hd !== domain || typeof email !== 'string' || !/^[^@\s]+@([^@\s]+)$/.test(email) || email.split('@')[1].toLowerCase() !== domain) return null
  return { sub, email, name: typeof name === 'string' ? name.slice(0, 100) : '' }
}

// Signs the student in and returns the page to go to, which hears what went wrong.
export async function finish(query: URLSearchParams) {
  const jar = await cookies()
  const [state, nonce, verifier, from = ''] = (jar.get(trip)?.value ?? '').split('.')
  jar.delete(trip)
  return ending(from, await enter(query, state, nonce, verifier))
}

// Google's tokens are not kept.
async function enter(query: URLSearchParams, state: string, nonce: string, verifier?: string): Promise<Problem | null> {
  if (!verifier || !equal(query.get('state') ?? '', state)) return 'expired'
  if (query.get('error') === 'access_denied') return 'cancelled'
  try {
    const { id_token } = await google('https://oauth2.googleapis.com/token', new URLSearchParams({
      code: query.get('code') ?? '', client_id: id(), client_secret: secret(), redirect_uri: callback(),
      grant_type: 'authorization_code', code_verifier: verifier,
    }))
    const student = await readToken(String(id_token), nonce)
    if (!student) return 'account'
    const value = Buffer.from(JSON.stringify({ ...student, until: Date.now() + hours * 3_600_000 })).toString('base64url')
    ;(await cookies()).set(session, `${value}.${sign(value)}`, { ...cookie(), sameSite: 'lax', maxAge: hours * 3600 })
    return null
  } catch (error) {
    console.error('Google sign-in failed.', (error as Error).message)
    return 'failed'
  }
}

export async function student(): Promise<Student | null> {
  if (!hasGoogle()) return null
  const [value, signature] = ((await cookies()).get(session)?.value ?? '').split('.')
  if (!signature || !equal(signature, sign(value))) return null
  const { until, ...person } = open(value)
  return until > Date.now() ? person : null
}

export async function signOut() {
  (await cookies()).delete(session)
}
