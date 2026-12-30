import { readEdit, readForm, refuse } from '../../../admin/requests'
import { recipients } from '../../../content'
import { check, messageFields } from '../../../content/fields'
import { addMessage, markMessage, removeMessage, type NewMessage } from '../../../content/messages'
import { getContent } from '../../../content/store'

const thanks = 'Sent. The Technical Board can read it now.'
const gone = 'That message is already gone.'

export async function POST(request: Request) {
  const form = await readForm(request, messageFields, 40_000, value => check(messageFields, value), thanks)
  if (form instanceof Response) return form
  if (!recipients(await getContent()).includes(form.to)) return refuse('Choose who it’s for from the list.', 422)
  try {
    if (!await addMessage(form as NewMessage)) return refuse('The inbox is full. Try again another day.', 503)
    return Response.json({ message: thanks })
  } catch (error) {
    console.error('Could not save a message.', (error as Error).message)
    return refuse('Could not send your message. Try again in a moment.', 503)
  }
}

export async function PUT(request: Request) {
  const body = await readEdit(request)
  if (body instanceof Response) return body
  if (typeof body.handled !== 'boolean') return refuse('Send handled as true or false.', 400)
  return await markMessage(body.id, body.handled) ? Response.json({}) : refuse(gone, 404)
}

export async function DELETE(request: Request) {
  const body = await readEdit(request)
  if (body instanceof Response) return body
  return await removeMessage(body.id) ? Response.json({}) : refuse(gone, 404)
}
