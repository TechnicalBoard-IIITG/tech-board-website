import { address, sameOrigin } from '../../../admin/session'
import { maxInput, maxSource } from '../../../compiler/languages'
import { Busy, canRun, hasRunner, run } from '../../../compiler/run'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const refuse = (error: string, status: number) => Response.json({ error }, { status })
const offline = 'The compiler is offline. Try again later.'

// High, because a whole lab can share one address.
const perMinute = 120
let minute = 0
const counts = new Map<string, number>()

function tooMany(from: string) {
  const now = Math.floor(Date.now() / 60_000)
  if (now !== minute) counts.clear()
  minute = now
  const count = (counts.get(from) ?? 0) + 1
  counts.set(from, count)
  return count > perMinute
}

export const GET = () => Response.json({ ready: hasRunner() })

// The code is passed on and forgotten: never stored, never logged.
export async function POST(request: Request) {
  if (!sameOrigin(request)) return refuse('Run code from this site.', 403)
  if (!hasRunner()) return refuse(offline, 503)
  if (tooMany(address(request))) return refuse('Too many runs from your network. Wait a minute.', 429)
  // JSON can write one character as six, so this only stops the absurd.
  const most = (maxSource + maxInput) * 6 + 200
  if (Number(request.headers.get('content-length')) > most) return refuse('That is too long.', 413)
  const raw = await request.text()
  if (raw.length > most) return refuse('That is too long.', 413)
  let body: { language?: unknown, source?: unknown, input?: unknown } | null = null
  try { body = JSON.parse(raw) } catch {}
  const { language, source, input = '' } = body ?? {}
  if (!canRun(language)) return refuse('Choose a language from the list.', 422)
  if (typeof source !== 'string' || !source.trim()) return refuse('Write some code first.', 422)
  if (typeof input !== 'string') return refuse('Input must be text.', 422)
  if (source.length > maxSource || input.length > maxInput) return refuse('That is too long.', 413)
  try {
    return Response.json(await run(language, source, input))
  } catch (error) {
    if (error instanceof Busy) return refuse('Many programs are waiting. Try again in a few seconds.', 503)
    console.error('The compiler runner failed:', (error as Error).message)
    return refuse(offline, 502)
  }
}
