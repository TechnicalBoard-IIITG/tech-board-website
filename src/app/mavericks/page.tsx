import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import '@fontsource/cabin/latin-400.css'
import '@fontsource/cabin/latin-600.css'
import '@fontsource/cabin/latin-700.css'
import '@fontsource/spectral/latin-600.css'
import '@fontsource/spectral/latin-600-italic.css'
import { ClubNav, ClubPage } from '../../clubs/ClubPage'
import { LossMap } from '../../clubs/LossMap'
import { contourMap } from '../../clubs/landscape'
import { clubs, email, pending } from '../../content'
import '../../clubs/mavericks.css'

const club = clubs.find(({ id }) => id === 'mavericks')!

export const metadata: Metadata = { title: 'Mavericks, the Machine Learning Society, IIIT Guwahati', description: club.description }
export const viewport: Viewport = { themeColor: '#e4eee6' }

const symbols: [string, string, ReactNode][] = [
  ['Workshop', 'Shelter for beginners. Bring a laptop, and train your first model.',
    <g key="hut"><path d="M8 42V22L28 8L48 22V42z" fill="#17383d" /><path d="M23 42V29h10v13z" fill="#f4f8f3" /></g>],
  ['ML competition', 'A summit with a leaderboard on it.',
    <g key="summit"><path d="M28 5L51 43H5z" fill="none" stroke="#b3126b" strokeWidth="4" strokeLinejoin="round" /><circle cx="28" cy="31" r="4.5" fill="#b3126b" /></g>],
  ['Guest lecture', 'A viewpoint. See where machine learning gets used in the real world.',
    <path key="view" d="M28 40L6 28M28 40L12 15M28 40L28 6M28 40L44 15M28 40L50 28" stroke="#1d6f78" strokeWidth="5" strokeLinecap="round" />],
  ['Peer learning', 'A footpath worn in by the people who walked it last semester.',
    <path key="path" d="M3 38Q18 10 30 25T54 10" fill="none" stroke="#98582a" strokeWidth="5" strokeDasharray="9 6" />],
]

export default function Mavericks() {
  return <ClubPage id="mavericks">
    <header>
      <ClubNav sections={[['map', 'Map'], ['key', 'Key'], ['route', 'Route card'], ['join', 'Join']]} />
      <span>Sheet ML, Guwahati</span>
    </header>

    <main id="main">
      <LossMap contours={contourMap()} />

      <section id="key" className="pair panel">
        <div>
          <h2>Nobody starts at the bottom</h2>
          <p>Mavericks is where students at IIIT Guwahati learn machine learning by trying things, getting stuck somewhere silly and helping each other out of it. All backgrounds are welcome.</p>
        </div>
        <div className="legend">
          <h2>Key to symbols</h2>
          <dl>{symbols.map(([name, about, drawing]) => <div key={name}>
            <svg width="56" height="48" viewBox="0 0 56 48" aria-hidden="true">{drawing}</svg>
            <div><dt>{name}</dt><dd>{about}</dd></div>
          </div>)}</dl>
        </div>
      </section>

      <svg className="gamosa" role="img" aria-label="A gamosa border drawn in contour lines">
        <defs><pattern id="gamosa" width="128" height="128" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="#b22a2a" strokeWidth="2" strokeLinejoin="round">
            <path d="M64 4Q88 38 124 64Q90 88 64 124Q38 90 4 64Q38 40 64 4z" strokeWidth="3.5" /><path d="M64 16Q84 44 112 64Q84 84 64 112Q44 84 16 64Q44 44 64 16z" /><path d="M64 27Q80 49 101 64Q80 79 64 101Q48 79 27 64Q48 49 64 27z" /><path d="M64 38Q76 54 90 64Q76 74 64 90Q52 74 38 64Q52 54 64 38z" strokeWidth="3.5" /><path d="M64 49Q71 59 79 64Q71 69 64 79Q57 69 49 64Q57 59 64 49z" />
            <path d="M0 44Q14 26 40 0M0 30Q10 18 26 0M0 16Q6 9 12 0M128 44Q114 26 88 0M128 30Q118 18 102 0M128 16Q122 9 116 0M0 84Q14 102 40 128M0 98Q10 110 26 128M0 112Q6 119 12 128M128 84Q114 102 88 128M128 98Q118 110 102 128M128 112Q122 119 116 128" />
          </g><circle cx="64" cy="64" r="4" fill="#b22a2a" />
        </pattern></defs>
        <rect className="woven" width="100%" height="128" fill="url(#gamosa)" />
      </svg>

      <section id="route" className="panel">
        <h2>Route card</h2>
        <div className="legs">
          <span className="track" aria-hidden="true"><span className="marble" /></span>
          <ol>{[['First leg', 'Next workshop'], ['Second leg', 'Next competition'], ['Viewpoint', 'Next guest lecture']].map(([leg, stop]) =>
            <li key={leg}><strong>{leg}</strong><span>{stop}</span><span>{pending}</span></li>)}
          </ol>
        </div>
      </section>

      <section id="join" className="pair panel">
        <div>
          <h2>You are here. Walk with us.</h2>
          <p>Write to the gymkhana and ask for Mavericks. If you can run a Python script you’re ready, and if you can’t we’ll start there.</p>
          <a className="button" href={'mailto:' + email}>{email}</a>
        </div>
        <div>
          <p><strong>Coordinators</strong><br />{pending}</p>
          <a href={club.links[0][1]}>Club page on iiitg.ac.in</a>
          <p>Technical Board, IIIT Guwahati</p>
        </div>
      </section>
    </main>
  </ClubPage>
}
