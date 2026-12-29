import { isOpen, type BoardEvent } from './index'
import { canStore, database } from './store'

export type Registration = { event: string, email: string, name: string, createdAt: string }
export type OpenEvent = { id: string, title: string, when: string, left: number | null }

// shortcut: "no set limit" still stops here so a script cannot fill the disk, raise it if an event outgrows it.
const ceiling = 5000

export async function openEvents(events: BoardEvent[]): Promise<OpenEvent[]> {
  const open = events.filter(isOpen)
  if (!open.length || !canStore()) return []
  try {
    const { rows } = await (await database()).execute('SELECT event, COUNT(*) AS taken FROM registrations GROUP BY event')
    const taken = new Map(rows.map(row => [String(row.event), Number(row.taken)]))
    return open.map(({ id, title, host, month, year, details, seats }) => ({
      id, title,
      when: [host, `${month} ${year}`.trim(), details].filter(Boolean).join(', '),
      left: seats ? Math.max(0, Number(seats) - (taken.get(id) ?? 0)) : null,
    }))
  } catch (error) {
    console.error('Could not count registrations.', error)
    return []
  }
}

// The database counts places and rejects repeats inside one write transaction,
// so simultaneous requests cannot overfill an event. Returns false when full.
// A repeat counts as success, which also hides who has already registered.
export async function register({ id, seats }: BoardEvent, name: string, email: string) {
  const places = Number(seats) || ceiling
  const [{ rowsAffected }, { rows: [{ taken }] }] = await (await database()).batch([
    {
      sql: `INSERT INTO registrations (event, email, name, created_at)
        SELECT ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM registrations WHERE event = ?) < ?
        ON CONFLICT DO NOTHING`,
      args: [id, email, name, new Date().toISOString(), id, places],
    },
    { sql: 'SELECT COUNT(*) AS taken FROM registrations WHERE event = ?', args: [id] },
  ], 'write')
  return rowsAffected > 0 || Number(taken) < places
}

export async function listRegistrations(): Promise<Registration[]> {
  const { rows } = await (await database()).execute('SELECT * FROM registrations ORDER BY created_at, email')
  return rows.map(row => ({ event: String(row.event), email: String(row.email), name: String(row.name), createdAt: String(row.created_at) }))
}

export async function removeRegistrations(event: string, email?: string) {
  const { rowsAffected } = await (await database()).execute(email === undefined
    ? { sql: 'DELETE FROM registrations WHERE event = ?', args: [event] }
    : { sql: 'DELETE FROM registrations WHERE event = ? AND email = ?', args: [event, email] })
  return rowsAffected
}
