import type { Metadata } from 'next'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-600.css'
import { Registrations } from '../../../admin/Registrations'
import { signedIn } from '../../../admin/session'
import { SignIn } from '../../../admin/SignIn'
import { listRegistrations } from '../../../content/registrations'
import { canStore, readContent } from '../../../content/store'
import '../../../admin/admin.css'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Event registrations', robots: { index: false } }

export default async function Page() {
  if (!canStore()) return <main className="gate"><h1>Almost ready</h1><p>Set DATABASE_URL, then restart the server.</p></main>
  if (!await signedIn()) return <main className="gate"><h1>Event registrations</h1><SignIn /></main>
  const [saved, rows] = await Promise.all([readContent(), listRegistrations()])
  const { events } = saved!.content
  const lists = events.filter(({ id, signup }) => signup === 'Open' || rows.some(({ event }) => event === id))
    .map(({ id, title, seats }) => ({ id, title, seats }))
  // Keep lists reachable after their event leaves the site.
  for (const id of new Set(rows.map(({ event }) => event))) {
    if (!events.some(event => event.id === id)) lists.push({ id, title: `Removed event ${id}`, seats: '' })
  }
  return <Registrations lists={lists.map(list => ({ ...list, people: rows.filter(({ event }) => event === list.id) }))} />
}
