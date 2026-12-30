import { canStore } from '../content/store'
import type { Errors, Group } from '../content/fields'
import { address, sameOrigin, signedIn } from './session'

export const refuse = (error: string, status: number) => Response.json({ error }, { status })

// shortcut: counted inside one server process, move it to the database if the site runs on several.
const perAddress = 30
const minutes = 10
const sent = new Map<string, { count: number, until: number }>()
function tooMany(from: string) {
  if (sent.size > 5000) sent.clear()
  const record = sent.get(from)
  const count = record && record.until > Date.now() ? record.count + 1 : 1
  sent.set(from, { count, until: count === 1 ? Date.now() + minutes * 60_000 : record!.until })
  return count > perAddress
}

// Reads a form that anyone can send. `most` is its largest size in characters.
// `sender` is who the limit counts. Answers with a response when the form is refused, or caught by the trap field.
export async function readForm(request: Request, fields: Group, most: number, check: (value: unknown) => { value: unknown, errors: Errors }, thanks: string, sender = address(request)) {
  if (!sameOrigin(request)) return refuse('Send this from the site.', 403)
  if (!canStore()) return refuse('No database is configured.', 503)
  if (Number(request.headers.get('content-length')) > most) return refuse('That is too long.', 413)
  const raw = await request.text()
  if (raw.length > most) return refuse('That is too long.', 413)
  const form = new URLSearchParams(raw)
  // People never see this field. Bots fill it in, and learn nothing from the answer.
  if (form.get('fax')) return Response.json({ message: thanks })
  const { value, errors } = check(Object.fromEntries(Object.keys(fields.fields).map(key => [key, (form.get(key) ?? '').replace(/\r\n/g, '\n')])))
  const [problem] = Object.entries(errors)
  if (problem) return Response.json({ error: `${fields.fields[problem[0]].label}: ${problem[1]}`, errors }, { status: 422 })
  if (tooMany(sender)) return refuse('Many people on your network are sending things. Try again in 10 minutes.', 429)
  return value as Record<string, string>
}

// Reads JSON from a signed-in editor, or answers with why not.
export async function readEdit(request: Request) {
  if (!sameOrigin(request)) return refuse('Edit from this site.', 403)
  if (!await signedIn()) return refuse('Your session ended. Sign in again.', 401)
  if (!canStore()) return refuse('No database is configured.', 503)
  const body = await request.json().catch(() => null)
  if (typeof body?.id !== 'string') return refuse('Send an id.', 400)
  return body as { id: string } & Record<string, unknown>
}
