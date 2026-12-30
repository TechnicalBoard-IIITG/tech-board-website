'use client'

import { useState } from 'react'
import { base } from '../content'

// Sends a form without leaving the page, and says how it went.
export function useSend(path: string, waiting: string) {
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function send(form: HTMLFormElement) {
    if (busy) return false
    setBusy(true)
    setMessage(waiting)
    const response = await fetch(base + path, {
      method: 'POST',
      body: new URLSearchParams([...new FormData(form)] as [string, string][]),
    }).catch(() => null)
    const body = await response?.json().catch(() => null)
    setMessage(body?.message ?? body?.error ?? 'Could not reach the server. Your words are still here, so try again.')
    setBusy(false)
    return Boolean(response?.ok)
  }
  return { message, busy, send }
}
