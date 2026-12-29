'use client'

import { useState } from 'react'
import { base } from '../content'
import type { Registration } from '../content/registrations'

type List = { id: string, title: string, seats: string, people: Registration[] }

export function Registrations({ lists }: { lists: List[] }) {
  const [message, setMessage] = useState('')

  async function remove(question: string, body: { event: string, email?: string, all?: true }) {
    if (!confirm(question)) return
    const response = await fetch(base + '/api/registrations', { method: 'DELETE', body: JSON.stringify(body) }).catch(() => null)
    if (response?.ok) return location.reload()
    setMessage((await response?.json().catch(() => null))?.error ?? 'Could not reach the server. Nothing was removed.')
  }

  return <main className="registrations">
    <h1>Event registrations</h1>
    <p><a href={base + '/admin'}>Edit the site</a></p>
    <p className="problem" role="alert">{message}</p>
    {!lists.length && <p>Nobody has registered yet. Open registration for an event in the editor.</p>}
    {lists.map(({ id, title, seats, people }) => <section key={id} aria-label={title}>
      <h2>{title}</h2>
      <p>{people.length}{seats && ` of ${seats}`} registered</p>
      {people.length > 0 && <>
        <div className="scroll" tabIndex={0} role="group" aria-label={`People registered for ${title}`}><table>
          <thead><tr><th>Name</th><th>Email</th><th>Registered</th><th>Place</th></tr></thead>
          <tbody>{people.map(({ email, name, createdAt }) => <tr key={email}>
            <td>{name}</td><td>{email}</td>
            <td>{new Date(createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</td>
            <td><button type="button" aria-label={`Remove ${email}`} onClick={() => remove(`Remove ${email} from ${title}?`, { event: id, email })}>Remove</button></td>
          </tr>)}</tbody>
        </table></div>
        <button type="button" onClick={() => remove(`Delete all ${people.length} registrations for ${title}? This cannot be undone.`, { event: id, all: true })}>Delete this list</button>
      </>}
    </section>)}
  </main>
}
