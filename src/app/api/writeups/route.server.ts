import { readEdit, readForm, refuse } from '../../../admin/requests'
import { sameOrigin } from '../../../admin/session'
import { checkWriteup, writeupFields } from '../../../content/fields'
import { addWriteup, removeWriteup, saveWriteup, statuses, type NewWriteup, type Status } from '../../../content/writeups'
import { hasGoogle, student } from '../../../student'

const thanks = 'Sent. It goes on the wire once an editor has read it.'
const signInFirst = 'Sign in with your IIITG Google account first. If you were signed in, reload the page: your words are kept.'
const gone = 'That write-up is already gone.'

export async function POST(request: Request) {
  if (!sameOrigin(request)) return refuse('Send this from the site.', 403)
  if (!hasGoogle()) return refuse('Google sign-in is not set up on this server, so write-ups are off.', 503)
  const sender = await student()
  if (!sender) return refuse(signInFirst, 401)
  // Encoding can make every character up to nine times longer.
  const form = await readForm(request, writeupFields, 200_000, checkWriteup, thanks, 'student:' + sender.sub)
  if (form instanceof Response) return form
  try {
    const result = await addWriteup(form as NewWriteup, sender)
    if (result === 'full') return refuse('Many write-ups are already waiting. Try again another day.', 503)
    if (result !== 'saved') {
      const again = result.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'long', timeStyle: 'short' })
      return Response.json({ error: `You’ve sent one in the last 3 days. You can send another after ${again}.`, again }, { status: 429 })
    }
    return Response.json({ message: thanks })
  } catch (error) {
    console.error('Could not save a write-up.', (error as Error).message)
    return refuse('Could not send your write-up. Try again in a moment.', 503)
  }
}

export async function PUT(request: Request) {
  const body = await readEdit(request)
  if (body instanceof Response) return body
  if (!statuses.includes(body.status as Status)) return refuse('Send a known status.', 400)
  const { value, errors } = checkWriteup(body.writeup)
  if (Object.keys(errors).length) return Response.json({ error: 'Some fields need fixing.', errors }, { status: 422 })
  return await saveWriteup(body.id, body.status as Status, value as NewWriteup) ? Response.json({}) : refuse(gone, 404)
}

export async function DELETE(request: Request) {
  const body = await readEdit(request)
  if (body instanceof Response) return body
  return await removeWriteup(body.id) ? Response.json({}) : refuse(gone, 404)
}
