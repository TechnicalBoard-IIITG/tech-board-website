import type { CSSProperties, ReactNode } from 'react'
import '@fontsource/ibm-plex-mono/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-600.css'
import '@fontsource/workbench/latin-400.css'
import logo from '../../public/techboard.svg'
import { clubList, clubPath, homePath, boardPages, boardPath, type BoardPageId, type ClubId } from '../content'
import { getContent } from '../content/store'
import { Arrival, WireNode } from './Arrival'
import { ClubMotion } from './clubMotion'
import { armHeight, Poles, wireDip } from './Poles'
import { SignalHandoff } from './SignalHandoff'
import './club.css'

export { Arrival, WireNode }
export type PageId = ClubId | BoardPageId

export function ClubNav({ sections }: { sections: [string, string][] }) {
  return <nav aria-label="Main">
    <a className="home" href={homePath}><img src={logo.src} alt="" width="28" height="28" />techboard@iiitg</a>
    {sections.map(([id, name]) => <a key={id} href={'#' + id}>{name}</a>)}
  </nav>
}

async function Wire({ id }: { id: PageId }) {
  const club = !boardPages.includes(id as BoardPageId)
  // Board pages and clubs are separate lines. Each ends with the way home.
  const stops = club
    ? clubList(await getContent()).map(({ id, short }) => ({ id: id as PageId, name: short, path: clubPath(id) }))
    : boardPages.map(id => ({ id: id as PageId, name: id, path: boardPath(id) }))
  const current = stops.findIndex(stop => stop.id === id)
  const next = stops[current + 1]
  // One pole per stop, at the centre of equal columns.
  const spacing = 1000 / stops.length
  const route = `M${(current + .5) * spacing} ${armHeight}q${spacing / 2} ${wireDip} ${spacing} 0`

  return <footer className="wire">
    <div className="weave" aria-hidden="true" />
    {next
      ? <a className="next" href={next.path}>
        <span>{!club && <span className="node" aria-hidden="true" />}next on the wire</span>
        <strong>{next.name}</strong>
      </a>
      : <a className="next" href={homePath}><strong>Back to Home</strong></a>}
    <nav aria-label={club ? 'Clubs' : 'Board pages'}>
      <svg viewBox="0 0 1000 130" preserveAspectRatio="none" aria-hidden="true">
        <Poles id="wire-mast" first={spacing / 2} spacing={spacing} count={stops.length} height={130}>
          {next && <>
            <path className="route" d={route} vectorEffect="non-scaling-stroke" />
            <path className="pulse" d={route} pathLength="100" />
          </>}
        </Poles>
      </svg>
      <ul style={{ '--stops': stops.length } as CSSProperties}>
        {stops.map(stop => <li key={stop.id}>
          <a href={stop.path} aria-current={stop.id === id ? 'page' : undefined}>
            <span className="node" aria-hidden="true" /><span>{stop.name}</span>
          </a>
        </li>)}
      </ul>
    </nav>
    <div className="ways">
      <a href={club ? `${homePath}#${id}` : homePath}>cd .. (back to the Technical Board)</a>
      {club && <a href={`${boardPath('resources')}#${id}`}><span className="node" aria-hidden="true" />open resources</a>}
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
