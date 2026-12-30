'use client'

import { useState } from 'react'
import { Article } from '../board/Article'
import { base } from '../content'
import { isWeb, writeupFields, type Errors } from '../content/fields'
import type { Status, Writeup } from '../content/writeups'
import { AdminPage, edit, when } from './AdminPage'
import { Input } from './Editor'

const moves: Record<Status, [string, Status][]> = {
  waiting: [['Publish', 'published'], ['Reject', 'rejected']],
  published: [['Save', 'published'], ['Unpublish', 'unpublished']],
  rejected: [['Publish', 'published'], ['Put back in the queue', 'waiting']],
  unpublished: [['Publish', 'published'], ['Save', 'unpublished']],
}

function Entry({ saved, fail }: { saved: Writeup, fail: (problem: string) => void }) {
  const { id, status, createdAt } = saved
  const [draft, setDraft] = useState<Record<string, any>>(saved)
  const [errors, setErrors] = useState<Errors>({})
  const path = (key: string) => `${id}.${key}`

  async function send(method: 'PUT' | 'DELETE', next?: Status) {
    const failed = await edit('/api/writeups', method, { id, status: next, writeup: draft })
    if (!failed) return location.reload()
    setErrors(Object.fromEntries(Object.entries(failed.errors ?? {}).map(([key, error]) => [path(key), error])))
    fail(`${saved.title}: ${failed.error}`)
  }

  return <section aria-label={saved.title}>
    <h2>{saved.title}</h2>
    <p>{status}. From {saved.author}, {saved.email}, {when(createdAt)}
      {status === 'published' && <>. <a href={`${base}/writeups${saved.url ? '' : '/' + id}`} target="_blank">See it on the site</a></>}</p>
    <details open={status === 'waiting'}>
      <summary>Read and edit</summary>
      {isWeb(draft.url) && <p><a href={draft.url} target="_blank" rel="noopener noreferrer">Open {draft.url}</a></p>}
      {draft.body && <div className="preview"><Article text={draft.body} /></div>}
      {Object.entries(writeupFields.fields).map(([key, field]) => <Input key={key} field={field} path={path(key)} value={draft[key]} errors={errors}
        change={(_, value) => setDraft({ ...draft, [key]: value })} />)}
    </details>
    <div className="actions">
      {moves[status].map(([name, next], i) => <button key={name} type="button" className={i ? undefined : 'primary'} onClick={() => send('PUT', next)}>{name}</button>)}
      <button type="button" onClick={() => confirm(`Delete “${saved.title}”? This cannot be undone.`) && send('DELETE')}>Delete</button>
    </div>
  </section>
}

export function Writeups({ writeups }: { writeups: Writeup[] }) {
  const [problem, setProblem] = useState('')
  return <AdminPage here="writeups" problem={problem}>
    {!writeups.length && <p>Nobody has sent a write-up yet.</p>}
    {writeups.map(writeup => <Entry key={writeup.id} saved={writeup} fail={setProblem} />)}
  </AdminPage>
}
