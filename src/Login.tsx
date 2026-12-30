'use client'

import { useEffect, useState } from 'react'
import { base } from './content'
import { signOut, takeProblem } from './signin'

// `from` is the page to come back to. Without one, sign-in ends at the write-up form, which shows its own problems.
export function Login({ from, ready, person }: { from?: string, ready: boolean, person: { name: string, email: string } | null }) {
  const [problem, setProblem] = useState('')
  useEffect(() => { if (from) setProblem(takeProblem()) }, [from])

  const label = <><span className="student">student </span>login</>
  return <div className="login">
    {ready && !person ? <a href={`${base}/api/google${from ? '?from=' + from : ''}`} aria-label="Student login">{label}</a>
      : <details
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false }}
        onKeyDown={event => {
          if (event.key !== 'Escape') return
          event.currentTarget.open = false
          event.currentTarget.querySelector('summary')!.focus()
        }}>
        <summary aria-label={person ? `Your account, ${person.email}` : 'Student login'}>
          {person ? <span className="who">{person.name.split(' ')[0] || person.email.split('@')[0]}</span> : label}
        </summary>
        <div tabIndex={-1}>
          {person ? <>
            <p>Signed in as {person.email}</p>
            <button type="button" onClick={async () => setProblem(await signOut())}>Sign out</button>
          </> : <p>Google sign-in isn’t set up on this server yet. See docs/BACKEND.md.</p>}
        </div>
      </details>}
    {problem && <p role="alert">{problem}</p>}
  </div>
}
