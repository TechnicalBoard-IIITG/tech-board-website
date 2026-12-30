import { refuse } from '../../../admin/requests'
import { sameOrigin } from '../../../admin/session'
import { hasGoogle, signOut, start } from '../../../student'

export async function GET(request: Request) {
  if (!hasGoogle()) return refuse('Google sign-in is not set up on this server.', 503)
  return new Response(null, { status: 303, headers: { Location: await start(new URL(request.url).searchParams.get('from') ?? '') } })
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return refuse('Sign out from this site.', 403)
  await signOut()
  return Response.json({})
}
