import type { Metadata } from 'next'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-600.css'
import { Editor } from '../../admin/Editor'
import { canSignIn, signedIn } from '../../admin/session'
import { SignIn } from '../../admin/SignIn'
import { canStore, listRevisions, readContent } from '../../content/store'
import '../../admin/admin.css'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Edit the Technical Board site', robots: { index: false } }

export default async function Admin() {
  const missing = !canSignIn() ? 'Set ADMIN_PASSWORD to 12 characters or more, then restart the server.'
    : !canStore() ? 'Set DATABASE_URL, then restart the server.' : ''
  if (missing) return <main className="gate"><h1>Almost ready</h1><p>{missing}</p></main>
  if (!await signedIn()) return <main className="gate"><h1>Edit the site</h1><SignIn /></main>
  const [saved, revisions] = await Promise.all([readContent(), listRevisions()])
  return <Editor saved={saved!} revisions={revisions} />
}
