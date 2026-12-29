'use client'

import { useState } from 'react'
import { base } from '../content'
import type { OpenEvent } from '../content/registrations'

export function Register({ events }: { events: OpenEvent[] }) {
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const first = events.find(({ left }) => left !== 0)

  async function submit(form: HTMLFormElement) {
    setBusy(true)
    setMessage('Saving your place…')
    const response = await fetch(base + '/api/registrations', {
      method: 'POST',
      body: new URLSearchParams([...new FormData(form)] as [string, string][]),
    }).catch(() => null)
    const body = await response?.json().catch(() => null)
    setMessage(body?.message ?? body?.error ?? 'Could not reach the server. Try again.')
    setBusy(false)
  }

  return <form method="post" action={base + '/api/registrations'}
    onSubmit={event => { event.preventDefault(); if (!busy) submit(event.currentTarget) }}>
    <fieldset>
      <legend>Event</legend>
      {events.map(({ id, title, when, left }) => <label key={id}>
        <input type="radio" name="event" value={id} required disabled={left === 0} defaultChecked={id === first?.id} />
        <span><strong>{title}</strong><br />{when}{left !== null && (left ? `, ${left} ${left === 1 ? 'place' : 'places'} left` : ', full')}</span>
      </label>)}
    </fieldset>
    <label>Name <input name="name" autoComplete="name" maxLength={100} required /></label>
    <label>Institute email <input name="email" type="email" autoComplete="email" maxLength={100} required
      pattern=".+@iiitg\.ac\.in" title="Use your institute email, ending in @iiitg.ac.in" placeholder="you@iiitg.ac.in" /></label>
    <button className="button" aria-disabled={busy} disabled={!first}>register</button>
    <p role="status">{message}</p>
  </form>
}
