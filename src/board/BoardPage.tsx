import type { ReactNode } from 'react'
import '@fontsource/ibm-plex-mono/latin-400.css'
import logo from '../../public/techboard.svg'
import { ClubPage } from '../clubs/ClubPage'
import { boardPages, boardPath, homePath, pageName, type BoardPageId } from '../content'
import { StudentLogin } from '../StudentLogin'
import './board.css'

export { Prompt } from './Prompt'

export function BoardPage({ id, children }: { id: BoardPageId, children: ReactNode }) {
  return <ClubPage id={id}>
    <header className="masthead">
      <nav aria-label="Main">
        <a className="home" href={homePath}><img src={logo.src} alt="" width="28" height="28" />techboard@iiitg</a>
        {boardPages.map(page => <a key={page} href={boardPath(page)} aria-current={page === id ? 'page' : undefined}>{pageName(page)}</a>)}
      </nav>
      <StudentLogin page={id} />
    </header>
    <main id="main">{children}</main>
  </ClubPage>
}
