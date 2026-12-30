'use client'

import { useState } from 'react'
import type { Message } from '../content/messages'
import { AdminPage, edit, when } from './AdminPage'

export function Messages({ messages }: { messages: Message[] }) {
  const [problem, setProblem] = useState('')

  async function send(method: 'PUT' | 'DELETE', body: object) {
    const failed = await edit('/api/messages', method, body)
    if (failed) setProblem(failed.error)
    else location.reload()
  }

  const fresh = messages.filter(({ handled }) => !handled).length
  return <AdminPage here="messages" problem={problem}>
    <p>{messages.length ? `${fresh} to handle, ${messages.length - fresh} handled. Answer from your own email.` : 'Nobody has written yet.'}</p>
    {messages.map(({ id, to, about, name, email, message, createdAt, handled }) => <section key={id} aria-label={`${about}, from ${name}`} data-done={handled || undefined}>
      <h2>{about}</h2>
      <p>For {to}. From {name}, {email}, {when(createdAt)}{handled && ', handled'}</p>
      <p className="sent">{message}</p>
      <div className="actions">
        <button type="button" onClick={() => send('PUT', { id, handled: !handled })}>{handled ? 'Mark as new' : 'Mark handled'}</button>
        <button type="button" onClick={() => confirm(`Delete this message from ${name}? This cannot be undone.`) && send('DELETE', { id })}>Delete</button>
      </div>
    </section>)}
  </AdminPage>
}
