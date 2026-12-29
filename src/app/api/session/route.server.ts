import { address, canSignIn, paused, sameOrigin, signIn, signOut } from '../../../admin/session'

export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: 'Sign in from this site.' }, { status: 403 })
  if (!canSignIn()) return Response.json({ error: 'Set ADMIN_PASSWORD to 12 characters or more first.' }, { status: 503 })
  const from = address(request)
  if (paused(from)) return Response.json({ error: 'Too many tries. Wait 15 minutes.' }, { status: 429 })
  const body = await request.json().catch(() => null)
  const password = typeof body?.password === 'string' ? body.password.slice(0, 200) : ''
  if (await signIn(password, from)) return Response.json({ ok: true })
  return Response.json({ error: 'Wrong password.' }, { status: 401 })
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: 'Sign out from this site.' }, { status: 403 })
  await signOut()
  return Response.json({ ok: true })
}
