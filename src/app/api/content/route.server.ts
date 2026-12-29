import { sameOrigin, signedIn } from '../../../admin/session'
import { check, contentFields } from '../../../content/fields'
import type { Content } from '../../../content'
import { canStore, listRevisions, nameEvents, readContent, saveContent } from '../../../content/store'

export const dynamic = 'force-dynamic'
const refuse = (error: string, status: number) => Response.json({ error }, { status })

// Anyone can read what the site already shows. Older versions need a session.
export async function GET(request: Request) {
  const asked = new URL(request.url).searchParams.get('version')
  if (asked === null) return Response.json(await readContent())
  if (!await signedIn()) return refuse('Sign in first.', 401)
  const saved = /^\d{1,9}$/.test(asked) ? await readContent(Number(asked)) : null
  return saved ? Response.json(saved) : refuse('That version does not exist.', 404)
}

export async function PUT(request: Request) {
  if (!sameOrigin(request)) return refuse('Save from this site.', 403)
  if (!await signedIn()) return refuse('Your session ended. Sign in again to save.', 401)
  if (!canStore()) return refuse('No database is configured.', 503)
  const raw = await request.text()
  if (raw.length > 500_000) return refuse('That is too much content.', 413)
  let body: { content?: unknown, version?: unknown } | null = null
  try { body = JSON.parse(raw) } catch { /* handled below */ }
  if (!body || !Number.isInteger(body.version)) return refuse('Send content and the version it was based on.', 400)
  const { value, errors } = check(contentFields, body.content)
  if (Object.keys(errors).length) return Response.json({ error: 'Some fields need fixing.', errors }, { status: 422 })
  const content = nameEvents(value as Content)
  const saved = await saveContent(content, body.version as number)
  if (!saved) return refuse('Someone else saved while you were editing. Copy your changes, reload and add them again.', 409)
  return Response.json({ ...saved, content, revisions: await listRevisions() })
}
