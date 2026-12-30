import type { BoardPageId } from './content'
import { canStore } from './content/store'
import { Login } from './Login'
import { hasGoogle, student } from './student'
import './login.css'

// Absent where nobody can sign in: the static copy, and a live server without Google. While developing
// it stays, and says what is missing.
export async function StudentLogin({ page }: { page: BoardPageId | 'home' }) {
  if (!canStore() || (!hasGoogle() && process.env.NODE_ENV === 'production')) return null
  const person = await student()
  return <Login from={page === 'writeups' ? undefined : page} ready={hasGoogle()} person={person && { name: person.name, email: person.email }} />
}
