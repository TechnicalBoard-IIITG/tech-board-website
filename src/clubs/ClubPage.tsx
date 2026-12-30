import type { ReactNode } from 'react'
import '@fontsource/ibm-plex-mono/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-600.css'
import '@fontsource/workbench/latin-400.css'
import logo from '../../public/techboard.svg'
import { homePath, boardPages, boardPath, wireStops, type BoardPageId, type ClubId } from '../content'
import { getContent } from '../content/store'
import { ClubMotion } from './clubMotion'
import { armHeight, Poles, wireDip } from './Poles'
import './club.css'

export type PageId = ClubId | BoardPageId
const resourcesOf = (id: PageId) => `${boardPath('resources')}#${id}`

// `club` adds a way to that club's part of the resources page.
export function ClubNav({ sections, club }: { sections: [string, string][], club?: ClubId }) {
  return <nav aria-label="Main">
    <a className="home" href={homePath}><img src={logo.src} alt="" width="28" height="28" />techboard@iiitg</a>
    {sections.map(([id, name]) => <a key={id} href={'#' + id}>{name}</a>)}
    {club && <a href={resourcesOf(club)}>Resources</a>}
  </nav>
}

async function Wire({ id }: { id: PageId }) {
  const club = !boardPages.includes(id as BoardPageId)
  const loop = wireStops(await getContent())
  const start = loop.findIndex(stop => stop.id === id)
  // Nine stops of the loop with this page in the middle. club.css shows the poles around it.
  const middle = 4
  const stops = Array.from({ length: 2 * middle + 1 }, (_, i) => loop[(start + i + loop.length - middle) % loop.length])
  const next = stops[middle + 1]
  // One pole per stop, at the centre of equal columns.
  const spacing = 200
  const route = `M${(middle + .5) * spacing} ${armHeight}q${spacing / 2} ${wireDip} ${spacing} 0`

  return <footer className="wire">
    <div className="weave" aria-hidden="true" />
    <a className="next" href={next.path}>
      <span><span className="node" aria-hidden="true" />next on the wire</span>
      <strong>{next.name}</strong>
    </a>
    <nav aria-label="Along the wire">
      <div className="line">
        <svg viewBox={`0 0 ${spacing * stops.length} 130`} preserveAspectRatio="none" aria-hidden="true">
          <Poles id="wire-mast" first={spacing / 2} spacing={spacing} count={stops.length} height={130}>
            <path className="route" d={route} vectorEffect="non-scaling-stroke" />
            <path className="pulse" d={route} pathLength="100" />
          </Poles>
        </svg>
        <ul>
          {stops.map(stop => <li key={stop.id}>
            <a href={stop.path} aria-current={stop.id === id ? 'page' : undefined}>
              <span className="node" aria-hidden="true" /><span>{stop.name}</span>
            </a>
          </li>)}
        </ul>
      </div>
    </nav>
    <div className="ways">
      <a className="next" href={club ? `${homePath}#${id}` : homePath}>
        <span><span className="node" aria-hidden="true" />back to the</span>{' '}
        <strong>Technical Board</strong>
      </a>
      {club && <a href={resourcesOf(id)}><span className="node" aria-hidden="true" />open {stops[middle].name} resources</a>}
    </div>
  </footer>
}

export function ClubPage({ id, children }: { id: PageId, children: ReactNode }) {
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <div className={`club ${boardPages.includes(id as BoardPageId) ? 'board ' : ''}${id}`}>{children}</div>
    <Wire id={id} />
    <ClubMotion id={id} />
  </>
}
