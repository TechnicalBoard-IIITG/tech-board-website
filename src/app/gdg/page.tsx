import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import '@fontsource/figtree/latin-400.css'
import '@fontsource/figtree/latin-500.css'
import '@fontsource/figtree/latin-600.css'
import '@fontsource/figtree/latin-700.css'
import { Elsewhere } from '../../clubs/Elsewhere'
import { ClubNav, ClubPage } from '../../clubs/ClubPage'
import { LineIn } from '../../clubs/LineIn'
import { Switchboard } from '../../clubs/Switchboard'
import { clubTitle, names, orPending, upNext, writeTo } from '../../content'
import { getContent } from '../../content/store'
import '../../clubs/gdg.css'

export async function generateMetadata(): Promise<Metadata> {
  const { clubs } = await getContent()
  return { title: 'GDG on Campus, IIIT Guwahati', description: clubs.gdg.description }
}
export const viewport: Viewport = { themeColor: '#ffffff' }

export default async function Gdg() {
  const { clubs, exchange, pages: { gdg: words } } = await getContent()
  const club = clubs.gdg
  const directory: [string, [string, ReactNode][]][] = [
    [words.offeringsTitle, club.offerings.map(({ name, about }) => [name, about])],
    [words.queueTitle, upNext(club).map(({ title, when }) => [title, orPending(when)])],
    ['Enquiries', [
      ['Organisers', names(club.coordinators)],
      ['Partners and speakers', <a key="write" href={writeTo('An event', clubTitle(club))}>Write to us</a>],
      ['Part of', 'Technical Board, IIIT Guwahati'],
    ]],
  ]
  return <ClubPage id="gdg">
    <header className="panel">
      <ClubNav sections={[['exchange', 'Exchange'], ['directory', 'Directory'], ['join', 'Join']]} club="gdg" />
      <h1>GDG on Campus</h1>
      <p>{club.intro}</p>
    </header>

    <main id="main">
      <Switchboard {...exchange} />

      <section id="directory" className="panel">
        <h2>{words.directoryTitle}</h2>
        <div className="cards">
          {directory.map(([name, entries]) => <div key={name}>
            <h3>{name}</h3>
            <dl>{entries.map(([term, about]) => <div key={term}><dt>{term}</dt><dd>{about}</dd></div>)}</dl>
          </div>)}
        </div>
      </section>

      <section id="join" className="panel">
        <h2>{words.joinTitle}</h2>
        <p>{club.join}</p>
        <LineIn href={club.links[0].url}>
          <span className="plug" aria-hidden="true">
            <svg viewBox="0 0 900 130">
              <defs><pattern id="braid" width="88" height="72" patternUnits="userSpaceOnUse" patternTransform="translate(0 29)">
                <path d="M44 4L84 36L44 68L4 36zM44 20L24 36L44 52L64 36z" fill="#bd2230" fillRule="evenodd" /><path d="M44 29L53 36L44 43L35 36zM0 0H14L0 11zM88 0V11L74 0zM0 72V61L14 72zM88 72H74L88 61z" fill="#bd2230" />
              </pattern>
              {/* The pin shows up to the far inside edge of the hole. The path is measured from the hole's left edge. */}
              <clipPath id="in-hole"><path transform="translate(962)" d="M-3000 0H23V35A17 30 0 0 1 23 95V130H-3000z" /></clipPath></defs>
              <g className="braided" fill="none">
                <path d="M-2000 65H652" stroke="#1f1f1f" strokeWidth="76" /><path d="M-2000 65H652" stroke="#fff" strokeWidth="68" /><path d="M-2000 65H652" stroke="url(#braid)" strokeWidth="68" />
              </g>
              <g className="head" stroke="#1f1f1f" strokeWidth="4" strokeLinejoin="round">
                <path className="collar" d="M650 17H752Q766 17 766 31V99Q766 113 752 113H650z" fill="#4285f4" /><path d="M676 17V113M700 17V113M724 17V113" />
                <g clipPath="url(#in-hole)"><path className="tip" d="M766 45H846V52H866Q888 52 892 65Q888 78 866 78H846V85H766z" fill="#f9ab00" /><path d="M812 45V85M828 45V85" /></g>
              </g>
            </svg>
          </span>
          <span className="socket">
            <svg className="hole" viewBox="0 0 46 72" aria-hidden="true"><ellipse cx="23" cy="36" rx="20" ry="33" fill="#1f1f1f" /></svg>
            <span>Join the chapter</span>
          </span>
        </LineIn>
        <Elsewhere links={club.links.slice(1)} />
        <p className="notice">{words.notice}</p>
      </section>
    </main>
  </ClubPage>
}
