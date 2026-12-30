import { randomUUID } from 'node:crypto'
import { database } from './store'

export type NewMessage = { to: string, about: string, name: string, email: string, message: string }
export type Message = NewMessage & { id: string, createdAt: string, handled: boolean }

// shortcut: stops here so a script cannot fill the disk, raise it if the board keeps old messages.
const ceiling = 5000

// Returns false when the inbox is full.
export async function addMessage({ to, about, name, email, message }: NewMessage) {
  const { rowsAffected } = await (await database()).execute({
    sql: `INSERT INTO messages (id, recipient, about, name, email, message, created_at)
      SELECT ?, ?, ?, ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM messages) < ?`,
    args: [randomUUID(), to, about, name, email, message, new Date().toISOString(), ceiling],
  })
  return rowsAffected > 0
}

export async function listMessages(): Promise<Message[]> {
  const { rows } = await (await database()).execute('SELECT * FROM messages ORDER BY handled, created_at DESC')
  return rows.map(row => ({
    id: String(row.id), to: String(row.recipient), about: String(row.about), name: String(row.name),
    email: String(row.email), message: String(row.message), createdAt: String(row.created_at), handled: Boolean(row.handled),
  }))
}

export async function markMessage(id: string, handled: boolean) {
  const { rowsAffected } = await (await database()).execute({ sql: 'UPDATE messages SET handled = ? WHERE id = ?', args: [Number(handled), id] })
  return rowsAffected > 0
}

export async function removeMessage(id: string) {
  const { rowsAffected } = await (await database()).execute({ sql: 'DELETE FROM messages WHERE id = ?', args: [id] })
  return rowsAffected > 0
}
