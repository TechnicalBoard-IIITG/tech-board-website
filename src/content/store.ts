import { randomUUID } from 'node:crypto'
import { mkdir } from 'node:fs/promises'
import { connection as request } from 'next/server'
import { cache } from 'react'
import type { Client } from '@libsql/client'
import { defaults } from './defaults'
import { contentFields, fill } from './fields'
import type { Content } from './index'

export type Saved = { content: Content, version: number, savedAt: string | null }
export type Revision = { version: number, savedAt: string }

// A file needs a persistent disk, which Vercel does not have.
function databaseUrl() {
  if (process.env.SITE_MODE !== 'server') return undefined
  return process.env.DATABASE_URL || (process.env.VERCEL ? undefined : 'file:data/site.db')
}

export const canStore = () => Boolean(databaseUrl())

let connection: Promise<Client> | undefined

async function connect(url: string) {
  const { createClient } = await import('@libsql/client')
  const folder = /^file:(.*)[\\/][^\\/]+$/.exec(url)?.[1]
  if (folder) await mkdir(folder, { recursive: true })
  const client = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN, timeout: 5000 })
  await client.execute(`CREATE TABLE IF NOT EXISTS revisions (
    version INTEGER PRIMARY KEY, saved_at TEXT NOT NULL, content TEXT NOT NULL)`)
  await client.execute(`CREATE TABLE IF NOT EXISTS registrations (
    event TEXT NOT NULL, email TEXT NOT NULL, name TEXT NOT NULL, created_at TEXT NOT NULL,
    PRIMARY KEY (event, email))`)
  await client.execute(`CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY, recipient TEXT NOT NULL, about TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL,
    message TEXT NOT NULL, created_at TEXT NOT NULL, handled INTEGER NOT NULL DEFAULT 0)`)
  await client.execute(`CREATE TABLE IF NOT EXISTS writeups (
    id TEXT PRIMARY KEY, status TEXT NOT NULL, title TEXT NOT NULL, author TEXT NOT NULL, email TEXT NOT NULL,
    topic TEXT NOT NULL, summary TEXT NOT NULL, url TEXT NOT NULL, body TEXT NOT NULL,
    created_at TEXT NOT NULL, published_at TEXT)`)
  // Apart from the write-ups, so deleting one does not give its sender another turn.
  await client.execute(`CREATE TABLE IF NOT EXISTS writeup_turns (
    account TEXT PRIMARY KEY, writeup TEXT NOT NULL, sent_at TEXT NOT NULL)`)
  return client
}

export function database() {
  const url = databaseUrl()
  if (!url) throw new Error('No database is configured.')
  connection ??= connect(url).catch(error => {
    connection = undefined
    throw error
  })
  return connection
}

export async function readContent(version?: number): Promise<Saved | null> {
  if (!canStore()) return { content: defaults, version: 0, savedAt: null }
  const client = await database()
  const { rows: [row] } = await client.execute(version === undefined
    ? 'SELECT * FROM revisions ORDER BY version DESC LIMIT 1'
    : { sql: 'SELECT * FROM revisions WHERE version = ?', args: [version] })
  if (!row) return version === undefined ? { content: defaults, version: 0, savedAt: null } : null
  return {
    content: fill(contentFields, JSON.parse(String(row.content)), defaults) as Content,
    version: Number(row.version),
    savedAt: String(row.saved_at),
  }
}

// Pages read on every request, so a save shows up on the next load. If the
// database is unreachable the site stays up with the built-in content.
export const getContent = cache(async () => {
  if (!canStore()) return defaults
  await request()
  try {
    return (await readContent())!.content
  } catch (error) {
    console.error('Could not read saved content.', error)
    return defaults
  }
})

// Gives new events an id, and copies of an event their own.
export function nameEvents(content: Content): Content {
  const seen = new Set<string>()
  return { ...content, events: content.events.map(event => {
    const id = event.id && !seen.has(event.id) ? event.id : randomUUID()
    seen.add(id)
    return { ...event, id }
  }) }
}

// Every save adds a revision. The version check stops two people overwriting
// each other: the insert only happens on top of the version that was edited.
export async function saveContent(content: Content, basedOn: number) {
  const client = await database()
  const savedAt = new Date().toISOString()
  try {
    const { rowsAffected } = await client.execute({
      sql: `INSERT INTO revisions (version, saved_at, content)
        SELECT ?, ?, ? WHERE (SELECT COALESCE(MAX(version), 0) FROM revisions) = ?`,
      args: [basedOn + 1, savedAt, JSON.stringify(content), basedOn],
    })
    return rowsAffected ? { version: basedOn + 1, savedAt } : null
  } catch (error) {
    if ((error as { code?: string }).code?.startsWith('SQLITE_CONSTRAINT')) return null
    throw error
  }
}

export async function listRevisions(): Promise<Revision[]> {
  const client = await database()
  const { rows } = await client.execute('SELECT version, saved_at FROM revisions ORDER BY version DESC LIMIT 20')
  return rows.map(row => ({ version: Number(row.version), savedAt: String(row.saved_at) }))
}
