import { base } from './content'
import type { Problem } from './student'

// What the browser needs for Google sign-in, shared by the login button and the write-up form.
const problems: Record<Problem, string> = {
  account: 'That isn’t an IIITG account. Sign in with the Google account that ends in @iiitg.ac.in.',
  cancelled: 'Sign-in was cancelled.',
  expired: 'That sign-in took too long. Try again.',
  failed: 'Google sign-in didn’t work. Try again in a moment.',
}

// Reads what went wrong from the address, once.
export function takeProblem() {
  const url = new URL(location.href)
  const asked = url.searchParams.get('signin')
  if (!asked) return ''
  url.searchParams.delete('signin')
  history.replaceState(history.state, '', url)
  return problems[asked as Problem] ?? ''
}

// Reloads the page signed out, or returns what to say.
export async function signOut() {
  const response = await fetch(base + '/api/google', { method: 'DELETE' }).catch(() => null)
  if (!response?.ok) return 'Could not sign out. Try again.'
  location.reload()
  return ''
}
