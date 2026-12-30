import { refuse } from '../../../../admin/requests'
import { finish, hasGoogle } from '../../../../student'

export async function GET(request: Request) {
  if (!hasGoogle()) return refuse('Google sign-in is not set up on this server.', 503)
  return new Response(null, { status: 303, headers: { Location: await finish(new URL(request.url).searchParams) } })
}
