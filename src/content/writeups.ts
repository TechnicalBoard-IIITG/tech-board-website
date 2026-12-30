import { randomBytes } from 'node:crypto'
import type { Row } from '@libsql/client'
import { connection as request } from 'next/server'
import { canStore, database } from './store'

export type NewWriteup = { title: string, author: string, email: string, topic: string, summary: string, url: string, body: string }
export const statuses = ['waiting', 'published', 'rejected', 'unpublished'] as const
export type Status = typeof statuses[number]
export type Writeup = NewWriteup & { id: string, status: Status, createdAt: string, publishedAt: string }
// What the public pages get. The email stays behind.
export type Listed = Omit<Writeup, 'email' | 'body' | 'status' | 'createdAt'>

// shortcut: stops here so a script cannot fill the disk, raise it if editors fall this far behind.
const ceiling = 500

const listed = (row: Row): Listed => ({
  id: String(row.id), title: String(row.title), author: String(row.author), topic: String(row.topic),
  summary: String(row.summary), url: String(row.url), publishedAt: String(row.published_at ?? ''),
})
const publicColumns = 'id, title, author, topic, summary, url, published_at'

// Returns false when too many are already waiting.
export async function addWriteup({ title, author, email, topic, summary, url, body }: NewWriteup) {
  const words = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60).replace(/^-|-$/g, '')
  const { rowsAffected } = await (await database()).execute({
    sql: `INSERT INTO writeups (id, status, title, author, email, topic, summary, url, body, created_at)
      SELECT ?, 'waiting', ?, ?, ?, ?, ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM writeups WHERE status != 'published') < ?`,
    args: [[words, randomBytes(4).toString('hex')].filter(Boolean).join('-'), title, author, email, topic, summary, url, body, new Date().toISOString(), ceiling],
  })
  return rowsAffected > 0
}

export async function publishedWriteups(): Promise<Listed[]> {
  if (!canStore()) return []
  await request()
  try {
    const { rows } = await (await database()).execute(`SELECT ${publicColumns} FROM writeups WHERE status = 'published' ORDER BY published_at DESC`)
    return rows.map(listed)
  } catch (error) {
    console.error('Could not read write-ups.', error)
    return []
  }
}

export async function publishedWriteup(id: string): Promise<Listed & { body: string } | null> {
  const { rows: [row] } = await (await database()).execute({
    sql: `SELECT ${publicColumns}, body FROM writeups WHERE id = ? AND status = 'published'`, args: [id],
  })
  return row ? { ...listed(row), body: String(row.body) } : null
}

export async function listWriteups(): Promise<Writeup[]> {
  const { rows } = await (await database()).execute(`SELECT * FROM writeups ORDER BY status = 'waiting' DESC, created_at DESC`)
  return rows.map(row => ({
    ...listed(row), email: String(row.email), body: String(row.body), status: String(row.status) as Status, createdAt: String(row.created_at),
  }))
}

// The first time it is published sets its date. Later edits keep it.
export async function saveWriteup(id: string, status: Status, { title, author, email, topic, summary, url, body }: NewWriteup) {
  const { rowsAffected } = await (await database()).execute({
    sql: `UPDATE writeups SET status = ?, title = ?, author = ?, email = ?, topic = ?, summary = ?, url = ?, body = ?,
      published_at = CASE WHEN ? = 'published' THEN COALESCE(published_at, ?) ELSE published_at END WHERE id = ?`,
    args: [status, title, author, email, topic, summary, url, body, status, new Date().toISOString(), id],
  })
  return rowsAffected > 0
}

export async function removeWriteup(id: string) {
  const { rowsAffected } = await (await database()).execute({ sql: 'DELETE FROM writeups WHERE id = ?', args: [id] })
  return rowsAffected > 0
}
