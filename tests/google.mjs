// Stands in for Google. playwright.config.ts loads it into the test server ahead of the site with
// NODE_OPTIONS, so the site itself has no test switch. The code it is given says which token to hand out.
import { createHash, generateKeyPairSync, sign } from 'node:crypto'

const real = globalThis.fetch
const pair = () => generateKeyPairSync('rsa', { modulusLength: 2048 })
const [known, stranger] = [pair(), pair()]
const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url')

globalThis.fetch = async (input, init) => {
  const url = String(input?.url ?? input)
  if (url === 'https://www.googleapis.com/oauth2/v3/certs') {
    return Response.json({ keys: [{ ...known.publicKey.export({ format: 'jwk' }), kid: 'test', alg: 'RS256' }] })
  }
  if (url !== 'https://oauth2.googleapis.com/token') return real(input, init)
  const sent = Object.fromEntries(init.body)
  const { claims, challenge, forged } = JSON.parse(Buffer.from(sent.code, 'base64url'))
  const right = init.method === 'POST' && sent.grant_type === 'authorization_code' && sent.client_id === 'test-client' && sent.client_secret === 'test-secret'
    && sent.redirect_uri === 'http://127.0.0.1:4174/api/google/callback'
    && createHash('sha256').update(sent.code_verifier).digest('base64url') === challenge
  if (!right) return Response.json({ error: 'invalid_grant' }, { status: 400 })
  const token = `${encode({ alg: 'RS256', kid: 'test' })}.${encode(claims)}`
  return Response.json({ id_token: `${token}.${sign('sha256', Buffer.from(token), (forged ? stranger : known).privateKey).toString('base64url')}`, access_token: 'unused' })
}
