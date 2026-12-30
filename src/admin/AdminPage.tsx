'use client'

import type { ReactNode } from 'react'
import { base } from '../content'

// The lists people send to. The editor itself is at /admin.
export const adminPages = { '': 'Edit the site', messages: 'Messages', writeups: 'Write-ups', registrations: 'Event registrations' }

export function AdminPage({ here, problem, children }: { here: keyof typeof adminPages, problem: string, children: ReactNode }) {
  return <main className="lists">
    <h1>{adminPages[here]}</h1>
    <nav aria-label="Admin">{Object.entries(adminPages).map(([path, name]) =>
      <a key={path} href={`${base}/admin/${path}`.replace(/\/$/, '')} aria-current={path === here ? 'page' : undefined}>{name}</a>)}</nav>
    <p className="problem" role="alert">{problem}</p>
    {children}
  </main>
}

export const when = (iso: string) => new Date(iso).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })

// Returns the problem to show and the message for each wrong field, or nothing once it worked.
export async function edit(path: string, method: 'PUT' | 'DELETE', body: object): Promise<{ error: string, errors?: Record<string, string> } | null> {
  const response = await fetch(base + path, { method, body: JSON.stringify(body) }).catch(() => null)
  if (response?.ok) return null
  return await response?.json().catch(() => null) ?? { error: 'Could not reach the server. Nothing was changed.' }
}
