'use client'

import type { ReactNode } from 'react'
import { base } from '../content'
import { useSend } from './useSend'

// The parts every public form shares: the trap for bots, the note on what is kept,
// the button and the answer. `open` is false where it cannot be sent, and `closed` says why.
// `gate` takes the button's place while something else has to happen first.
export function SendForm({ path, open, closed = 'Sending is off here. This copy of the site is a preview with no server behind it.', button, gate, note, sent, className, children }: {
  path: string, open: boolean, closed?: string, button: string, gate?: ReactNode, note: ReactNode, sent?: () => void, className?: string, children: ReactNode
}) {
  const { message, busy, send } = useSend(path, 'Sending…')
  return <form className={className} method="post" action={base + path} onSubmit={async event => {
    event.preventDefault()
    const form = event.currentTarget
    if (!open || gate || !await send(form)) return
    form.reset()
    sent?.()
  }}>
    {children}
    <p className="trap" aria-hidden="true"><label>Leave this empty <input name="fax" tabIndex={-1} autoComplete="off" /></label></p>
    <p className="small">{note}</p>
    {gate || <button className="button" disabled={!open} aria-disabled={busy} aria-describedby={open ? undefined : path + '-closed'}>{button}</button>}
    {!open && <p id={path + '-closed'} className="small">{closed}</p>}
    <p role="status">{message}</p>
  </form>
}
