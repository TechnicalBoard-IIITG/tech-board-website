'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { base } from '../content'
import { signOut, takeProblem } from '../signin'
import { SendForm } from './SendForm'

const draft = 'write-up'

// Keeps what is typed in this tab until it is sent, so going to Google and back loses nothing.
export function WriteupForm({ open, closed, email, children }: { open: boolean, closed?: string, email?: string, children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const [problem, setProblem] = useState('')

  useEffect(() => {
    setProblem(takeProblem())
    try {
      const form = box.current!.querySelector('form')!
      for (const [name, value] of Object.entries(JSON.parse(sessionStorage.getItem(draft) ?? '{}'))) {
        const input = form.elements.namedItem(name) as HTMLInputElement | null
        if (input && value) input.value = String(value)
      }
    } catch { /* Storage is off, or holds something else. */ }
  }, [])

  function keep() {
    try {
      sessionStorage.setItem(draft, JSON.stringify(Object.fromEntries(new FormData(box.current!.querySelector('form')!))))
    } catch { /* Storage is off or full. The words stay in the form. */ }
  }

  return <div ref={box} onInput={keep} onChange={keep}>
    <SendForm path="/api/writeups" open={open} closed={closed} button="send it to the editors"
      sent={() => sessionStorage.removeItem(draft)}
      gate={open && !email && <a className="button" href={base + '/api/google'}>Sign in with Google to send</a>}
      note={<>
        {email && <>You’re signed in as {email}. <button type="button" className="plain" onClick={async () => setProblem(await signOut())}>Sign out</button><br /></>}
        You need an IIITG Google account, and can send one write-up every 3 days. Your name goes on it. We keep your email so an editor can reach you, and your Google account number to hold everyone to that limit. Neither is shown on the site. Ask us and we’ll take down the write-up and delete what we keep.
      </>}>
      {children}
    </SendForm>
    {problem && <p role="alert" className="lead">{problem}</p>}
  </div>
}
