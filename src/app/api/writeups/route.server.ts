import { readEdit, readForm, refuse } from '../../../admin/requests'
import { checkWriteup, writeupFields } from '../../../content/fields'
import { addWriteup, removeWriteup, saveWriteup, statuses, type NewWriteup, type Status } from '../../../content/writeups'

const thanks = 'Sent. It goes on the wire once an editor has read it.'
const gone = 'That write-up is already gone.'

export async function POST(request: Request) {
  // Encoding can make every character up to nine times longer.
  const form = await readForm(request, writeupFields, 200_000, checkWriteup, thanks)
  if (form instanceof Response) return form
  try {
    if (!await addWriteup(form as NewWriteup)) return refuse('Many write-ups are already waiting. Try again another day.', 503)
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
