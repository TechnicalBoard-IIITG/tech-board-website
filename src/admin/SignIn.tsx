'use client'

import { useState } from 'react'
import { base } from '../content'

export function SignIn() {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(form: HTMLFormElement) {
    setBusy(true)
    const response = await fetch(base + '/api/session', {
      method: 'POST',
      body: JSON.stringify({ password: new FormData(form).get('password') }),
    }).catch(() => null)
    if (response?.ok) return location.reload()
    setError((await response?.json().catch(() => null))?.error ?? 'Could not reach the server. Try again.')
    setBusy(false)
  }

  return <form onSubmit={event => { event.preventDefault(); submit(event.currentTarget) }}>
    <label htmlFor="password">Password</label>
    <input id="password" name="password" type="password" autoComplete="current-password" required aria-describedby="problem" />
    <p id="problem" className="problem" role="alert">{error}</p>
    <button className="primary" disabled={busy}>Sign in</button>
  </form>
}
