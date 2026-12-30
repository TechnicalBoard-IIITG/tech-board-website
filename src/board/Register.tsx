'use client'

import { base } from '../content'
import type { OpenEvent } from '../content/registrations'
import { useSend } from './useSend'

// Without `ready` nobody can log in here. Without `person` the visitor has not yet.
export function Register({ events, ready, person }: { events: OpenEvent[], ready: boolean, person: { name: string, email: string } | null }) {
  const { message, busy, send } = useSend('/api/registrations', 'Saving your place…')
  const first = events.find(({ left }) => left !== 0)

  return <form method="post" action={base + '/api/registrations'}
    onSubmit={event => { event.preventDefault(); if (person) send(event.currentTarget) }}>
    <fieldset disabled={!person}>
      <legend>Event</legend>
      {events.map(({ id, title, when, left }) => <label key={id}>
        <input type="radio" name="event" value={id} required disabled={left === 0} defaultChecked={id === first?.id} />
        <span><strong>{title}</strong><br />{when}{left !== null && (left ? `, ${left} ${left === 1 ? 'place' : 'places'} left` : ', full')}</span>
      </label>)}
    </fieldset>
    {person ? <>
      <label>Name <input name="name" autoComplete="name" defaultValue={person.name} maxLength={100} required /></label>
      <p>You’ll be registered as {person.email}.</p>
      <button className="button" aria-disabled={busy} disabled={!first}>register</button>
    </> : ready ? <a className="button" href={base + '/api/google?from=register'}>log in to register</a>
      : <p>Registration is off for now. Google sign-in isn’t set up on this server yet.</p>}
    <p role="status">{message}</p>
  </form>
}
