import type { Metadata } from 'next'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-600.css'
import { Writeups } from '../../../admin/Writeups'
import { signedIn } from '../../../admin/session'
import { SignIn } from '../../../admin/SignIn'
import { listWriteups } from '../../../content/writeups'
import { canStore } from '../../../content/store'
import '../../../admin/admin.css'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Write-ups', robots: { index: false } }

export default async function Page() {
  if (!canStore()) return <main className="gate"><h1>Almost ready</h1><p>Set DATABASE_URL, then restart the server.</p></main>
  if (!await signedIn()) return <main className="gate"><h1>Write-ups</h1><SignIn /></main>
  return <Writeups writeups={await listWriteups()} />
}
