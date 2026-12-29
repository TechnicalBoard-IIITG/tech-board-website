import type { CSSProperties, ReactNode } from 'react'
import '@fontsource/ibm-plex-mono/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-600.css'
import '@fontsource/workbench/latin-400.css'
import logo from '../../public/techboard.svg'
import { clubList, clubPath, homePath, boardPages, boardPath, type BoardPageId, type ClubId } from '../content'
import { getContent } from '../content/store'
import { Arrival } from './Arrival'
import { ClubMotion } from './clubMotion'
import { armHeight, Poles, wireDip } from './Poles'
import { SignalHandoff } from './SignalHandoff'
import './club.css'

export { Arrival }
export type PageId = ClubId | BoardPageId

export function ClubNav({ sections }: { sections: [string, string][] }) {
  return <nav aria-label="Main">
    <a className="home" href={homePath}><img src={logo.src} alt="" width="28" height="28" />techboard@iiitg</a>
    {sections.map(([id, name]) => <a key={id} href={'#' + id}>{name}</a>)}
  </nav>
}

// One pole per club, at the centre of four equal columns.
const spacing = 250
const span = (from: number) => `M${125 + from * spacing} ${armHeight}q${spacing / 2} ${wireDip} ${spacing} 0`

async function Wire({ id }: { id: PageId }) {
  const clubs = clubList(await getContent())
  const current = clubs.findIndex(club => club.id === id)
  // Board pages lead to each other, then join the clubs at the first pole.
  const boardIndex = boardPages.indexOf(id as BoardPageId)
  const nextBoard = boardIndex < 0 ? undefined : boardPages[boardIndex + 1]
  const next = clubs[(current + 1) % clubs.length]
  // The last club leaves on the right and comes back in on the left.
  const route = current === clubs.length - 1 ? [span(current), span(-1)] : [span(current)]

  return <footer className="wire">
    <div className="weave" aria-hidden="true" />
    <a className="next" href={nextBoard ? boardPath(nextBoard) : clubPath(next.id)}>
      <span>{nextBoard && <span className="node" aria-hidden="true" />}next on the wire</span>
      <strong>{nextBoard ?? next.short}</strong>
    </a>
    <nav aria-label="Clubs">
      <svg viewBox="0 0 1000 130" preserveAspectRatio="none" aria-hidden="true">
        <Poles id="club-mast" first={125} spacing={spacing} count={clubs.length} height={130}>
          <g className="route">{route.map(d => <path key={d} d={d} vectorEffect="non-scaling-stroke" />)}</g>
          {route.map((d, i) =>
            <path key={d} className="pulse" d={d} pathLength="100" style={{ '--leg': i } as CSSProperties} />)}
        </Poles>
      </svg>
      <ul>
        {clubs.map(club => <li key={club.id}>
          <a href={clubPath(club.id)} aria-current={club.id === id ? 'page' : undefined}>
            <span className="node" aria-hidden="true" /><span>{club.short}</span>
          </a>
        </li>)}
      </ul>
    </nav>
    <div className="ways">
      <a href={current < 0 ? homePath : `${homePath}#${id}`}>cd .. (back to the Technical Board)</a>
      {current >= 0 && <a href={`${boardPath('resources')}#${id}`}><span className="node" aria-hidden="true" />open resources</a>}
    </div>
  </footer>
}

export function ClubPage({ id, children }: { id: PageId, children: ReactNode }) {
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <div className={`club ${boardPages.includes(id as BoardPageId) ? 'board ' : ''}${id}`}>{children}</div>
    <Wire id={id} />
    <ClubMotion id={id} />
    <SignalHandoff />
  </>
}
