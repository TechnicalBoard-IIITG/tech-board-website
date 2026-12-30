import { refuse } from '../../../../admin/requests'
import { boardPath } from '../../../../content'
import { finish, hasGoogle } from '../../../../student'

// Always goes back to the write-up form, so nobody can choose another place to send people.
export async function GET(request: Request) {
  if (!hasGoogle()) return refuse('Google sign-in is not set up on this server.', 503)
  const problem = await finish(new URL(request.url).searchParams)
  return new Response(null, { status: 303, headers: { Location: `${boardPath('writeups')}${problem ? '?signin=' + problem : ''}#join` } })
}
