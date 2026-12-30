'use client'

import { useEffect, useState } from 'react'
import { base, homePath } from '../content'
import { check, contentFields, empty, type Errors, type Field, type Group } from '../content/fields'
import { adminPages } from './AdminPage'
import type { Revision, Saved } from '../content/store'

type Change = (path: string, value: unknown) => void

// Copies only the objects along the path, so React sees what changed.
function replace(source: unknown, [key, ...rest]: string[], value: unknown): unknown {
  if (key === undefined) return value
  const copy: any = Array.isArray(source) ? [...source] : { ...source as object }
  copy[key] = replace(copy[key], rest, value)
  return copy
}
const at = (source: unknown, path: string) => path.split('.').reduce((value: any, key) => value[key], source)

export function Input({ field, path, value, errors, change }: { field: Field, path: string, value: any, errors: Errors, change: Change }) {
  const error = errors[path]
  const hint = 'hint' in field ? field.hint : undefined

  if (field.type === 'group') return <fieldset>
    <legend>{field.label}</legend>
    {hint && <p className="hint">{hint}</p>}
    {Object.entries(field.fields).map(([key, child]) =>
      <Input key={key} field={child} path={`${path}.${key}`} value={value[key]} errors={errors} change={change} />)}
  </fieldset>

  if (field.type === 'list') {
    const items: unknown[] = value
    const swap = (i: number) => change(path, items.with(i, items[i - 1]).with(i - 1, items[i]))
    return <fieldset className="list">
      <legend>{field.label}</legend>
      {hint && <p className="hint">{hint}</p>}
      {items.map((item, i) => {
        const name = `${field.item} ${i + 1}`
        return <div className="item" key={i}>
          <Input field={{ ...field.of, label: `${field.of.label} ${i + 1}` }}
            path={`${path}.${i}`} value={item} errors={errors} change={change} />
          <div className="tools">
            <button type="button" disabled={i === 0} onClick={() => swap(i)} aria-label={`Move ${name} up`}>Up</button>
            <button type="button" disabled={items.length <= (field.min ?? 0)} onClick={() => change(path, items.toSpliced(i, 1))} aria-label={`Remove ${name}`}>Remove</button>
          </div>
        </div>
      })}
      {error && <p className="problem">{error}</p>}
      <button type="button" disabled={items.length >= field.max} onClick={() => change(path, [...items, empty(field.of)])}>Add {field.item}</button>
    </fieldset>
  }

  if (field.type === 'text' && field.hidden) return null

  const shared = {
    id: path, value, 'aria-invalid': Boolean(error), 'aria-describedby': error || hint ? path + '-note' : undefined,
    onChange: (event: { target: { value: string } }) => change(path, event.target.value),
  }
  return <div className="field">
    <label htmlFor={path}>{field.label}</label>
    {field.type === 'choice' ? <select {...shared}>{field.options.map(option => <option key={option}>{option}</option>)}</select>
      : field.long ? <textarea rows={(field.max ?? 0) > 1000 ? 16 : 3} {...shared} />
        : field.format === 'time' ? <input type="datetime-local" {...shared} />
          : <input type="text" inputMode={field.format === 'url' || field.format === 'email' ? field.format : field.format && 'numeric'} {...shared} />}
    {(error || hint) && <p id={path + '-note'} className={error ? 'problem' : 'hint'}>{error || hint}</p>}
  </div>
}

// Each club and each page gets its own entry beside the other top-level sections.
const sections = Object.entries(contentFields.fields).flatMap(([key, field]) =>
  key === 'clubs' || key === 'pages' ? Object.entries((field as Group).fields).map(([id, child]) => ({ path: `${key}.${id}`, field: child })) : [{ path: key, field }])
const holds = (section: string, path: string) => path === section || path.startsWith(section + '.')
const time = (iso: string) => new Date(iso).toLocaleString()

export function Editor({ saved, revisions: past }: { saved: Saved, revisions: Revision[] }) {
  const [content, setContent] = useState<unknown>(saved.content)
  const [version, setVersion] = useState(saved.version)
  const [revisions, setRevisions] = useState(past)
  const [open, setOpen] = useState(sections[0].path)
  const [errors, setErrors] = useState<Errors>({})
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [focus, setFocus] = useState('')

  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  useEffect(() => { if (focus) document.getElementById(focus)?.focus() }, [focus])

  const change: Change = (path, value) => {
    setContent((current: unknown) => replace(current, path.split('.'), value))
    setDirty(true)
    setMessage('')
    // Positions in a list shift, so drop messages below the changed path too.
    setErrors(current => Object.fromEntries(Object.entries(current).filter(([key]) => !holds(path, key))))
  }

  function showErrors(found: Errors) {
    const [first] = Object.keys(found)
    setErrors(found)
    setOpen(sections.find(({ path }) => holds(path, first))?.path ?? open)
    setFocus('')
    setTimeout(() => setFocus(first))
    const count = Object.keys(found).length
    setMessage(count === 1 ? 'Not saved. One field needs fixing.' : `Not saved. ${count} fields need fixing.`)
  }

  async function call(path: string, init?: RequestInit) {
    setBusy(true)
    const response = await fetch(base + path, init).catch(() => null)
    const body = await response?.json().catch(() => null)
    setBusy(false)
    if (response?.ok) return body
    if (body?.errors) showErrors(body.errors)
    else setMessage(body?.error ?? 'Could not reach the server. Your changes are still here.')
    return null
  }

  async function save() {
    const checked = check(contentFields, content)
    if (Object.keys(checked.errors).length) return showErrors(checked.errors)
    const result = await call('/api/content', { method: 'PUT', body: JSON.stringify({ content: checked.value, version }) })
    if (!result) return
    setContent(result.content)
    setVersion(result.version)
    setRevisions(result.revisions)
    setErrors({})
    setDirty(false)
    setMessage('Saved. The site shows it now.')
  }

  async function load(asked: string) {
    if (!asked || (dirty && !confirm('Replace your unsaved changes with that version?'))) return
    const result = await call('/api/content?version=' + asked)
    if (!result) return
    setContent(result.content)
    setErrors({})
    setDirty(true)
    setMessage(`Loaded version ${asked}. Save to put it on the site.`)
  }

  async function leave() {
    if (dirty && !confirm('Sign out and lose your unsaved changes?')) return
    if (await call('/api/session', { method: 'DELETE' })) {
      setDirty(false)
      setTimeout(() => location.reload())
    }
  }

  const section = sections.find(({ path }) => path === open)!
  return <form className="editor" noValidate onSubmit={event => { event.preventDefault(); save() }}>
    <header>
      <h1>Edit the site</h1>
      <p role="status">{message || (dirty ? 'Unsaved changes' : '')}</p>
      <label>Earlier versions <select value="" disabled={busy || !revisions.length} onChange={event => load(event.target.value)}>
        <option value="">{revisions.length ? 'Choose' : 'None yet'}</option>
        {revisions.map(({ version, savedAt }) => <option key={version} value={version}>{version}: {time(savedAt)}</option>)}
      </select></label>
      {Object.entries(adminPages).map(([path, name]) => path && <a key={path} href={`${base}/admin/${path}`} target="_blank">{name}</a>)}
      <a href={homePath} target="_blank">View site</a>
      <button type="button" disabled={busy} onClick={leave}>Sign out</button>
      <button className="primary" disabled={busy || !dirty}>Save</button>
    </header>
    <nav aria-label="Sections">
      {sections.map(({ path, field }) => <button key={path} type="button" aria-current={path === open ? 'true' : undefined} onClick={() => setOpen(path)}>
        {field.label}{Object.keys(errors).some(key => holds(path, key)) && <span className="problem"> needs fixing</span>}
      </button>)}
    </nav>
    <main key={open}>
      <Input field={section.field} path={open} value={at(content, open)} errors={errors} change={change} />
    </main>
  </form>
}
