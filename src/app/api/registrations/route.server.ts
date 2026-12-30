import { sameOrigin, signedIn } from '../../../admin/session'
import { isOpen } from '../../../content'
import { check, registrationFields } from '../../../content/fields'
import { register, removeRegistrations } from '../../../content/registrations'
import { canStore, readContent } from '../../../content/store'
import { hasGoogle, student } from '../../../student'

const refuse = (error: string, status: number) => Response.json({ error }, { status })

// Only for students signed in with Google. The email is theirs, whatever the form says.
// Takes an ordinary form body, so the form also works before scripts load.
export async function POST(request: Request) {
  if (!sameOrigin(request)) return refuse('Register from this site.', 403)
  if (!canStore()) return refuse('No database is configured.', 503)
  if (!hasGoogle()) return refuse('Registration is off. Google sign-in is not set up on this server.', 503)
  const person = await student()
  if (!person) return refuse('Log in with your IIITG account to register.', 401)
  const raw = await request.text()
  if (raw.length > 2000) return refuse('That is too long.', 413)
  const form = new URLSearchParams(raw)
  const { value, errors } = check(registrationFields, {
    event: form.get('event') ?? '', name: form.get('name') ?? '',
  })
  const [problem] = Object.entries(errors)
  if (problem) return Response.json({ error: `${registrationFields.fields[problem[0]].label}: ${problem[1]}`, errors }, { status: 422 })
  const { event: id, name } = value as Record<'event' | 'name', string>
  try {
    const event = (await readContent())!.content.events.find(event => event.id === id)
    if (!event || !isOpen(event)) return refuse('Registration for this event is closed.', 409)
    if (!await register(event, name, person.email.toLowerCase())) return refuse(`${event.title} is full. If you registered earlier, your place is safe.`, 409)
    return Response.json({ message: `You’re registered for ${event.title}.` })
  } catch (error) {
    console.error('Could not save a registration.', error)
    return refuse('Could not save your registration. Try again in a moment.', 503)
  }
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return refuse('Remove registrations from this site.', 403)
  if (!await signedIn()) return refuse('Your session ended. Sign in again.', 401)
  if (!canStore()) return refuse('No database is configured.', 503)
  const body = await request.json().catch(() => null)
  // Clearing a whole event must be asked for by name.
  if (typeof body?.event !== 'string' || (typeof body.email !== 'string' && body.all !== true)) return refuse('Send an event and an email, or all.', 400)
  return Response.json({ removed: await removeRegistrations(body.event, body.all === true ? undefined : body.email) })
}
