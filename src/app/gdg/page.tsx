import type { Metadata, Viewport } from 'next'
import '@fontsource/figtree/latin-400.css'
import '@fontsource/figtree/latin-500.css'
import '@fontsource/figtree/latin-600.css'
import '@fontsource/figtree/latin-700.css'
import { ClubNav, ClubPage } from '../../clubs/ClubPage'
import { Switchboard } from '../../clubs/Switchboard'
import { clubs, pending } from '../../content'
import '../../clubs/gdg.css'

const club = clubs.find(({ id }) => id === 'gdg')!

export const metadata: Metadata = { title: 'GDG on Campus, IIIT Guwahati', description: club.description }
export const viewport: Viewport = { themeColor: '#ffffff' }

const directory: [string, [string, string][]][] = [
  ['What we run', [
    ['Workshops', 'Hands-on, and pitched at beginners.'],
    ['Hackathons', 'Build in a team, then pitch what you made.'],
    ['Quizzes and showdowns', 'A friendly test of what you know.'],
  ]],
  ['Next on the line', [['Next event', pending], ['The one after that', pending]]],
  ['Enquiries', [['Organisers', pending], ['Partners and speakers', pending], ['Part of', 'Technical Board, IIIT Guwahati']]],
]

export default function Gdg() {
  return <ClubPage id="gdg">
    <header className="panel">
      <ClubNav sections={[['exchange', 'Exchange'], ['directory', 'Directory'], ['join', 'Join']]} />
      <h1>GDG on Campus</h1>
      <p>The student developer community at IIIT Guwahati. We connect people who want to build things with the people and tools to do it.</p>
    </header>

    <main id="main">
      <Switchboard />

      <section id="directory" className="panel">
        <h2>Directory</h2>
        <div className="cards">
          {directory.map(([name, entries]) => <div key={name}>
            <h3>{name}</h3>
            <dl>{entries.map(([term, about]) => <div key={term}><dt>{term}</dt><dd>{about}</dd></div>)}</dl>
          </div>)}
        </div>
      </section>

      <section id="join" className="panel">
        <h2>Your line is open</h2>
        <p>Join the chapter to hear about events and sign up for them. You don’t need any experience.</p>
        <a className="line-in" href={club.links[0][1]}>
          <span className="plug" aria-hidden="true">
            <svg viewBox="0 0 900 130" preserveAspectRatio="xMaxYMid slice">
              <defs><pattern id="braid" width="88" height="72" patternUnits="userSpaceOnUse">
                <path d="M44 4L84 36L44 68L4 36zM44 20L24 36L44 52L64 36z" fill="#bd2230" fillRule="evenodd" /><path d="M44 29L53 36L44 43L35 36zM0 0H14L0 11zM88 0V11L74 0zM0 72V61L14 72zM88 72H74L88 61z" fill="#bd2230" />
              </pattern></defs>
              <path d="M-10 29H650V101H-10z" fill="#fff" /><g transform="translate(0 29)"><path d="M-10 0H650V72H-10z" fill="url(#braid)" /></g>
              <g stroke="#1f1f1f" strokeWidth="4" strokeLinejoin="round">
                <path d="M-10 29H650M-10 101H650" /><path d="M650 17H752Q766 17 766 31V99Q766 113 752 113H650z" fill="#4285f4" /><path d="M676 17V113M700 17V113M724 17V113" />
                <path d="M766 45H846V52H866Q888 52 892 65Q888 78 866 78H846V85H766z" fill="#f9ab00" /><path d="M812 45V85M828 45V85" />
              </g>
            </svg>
          </span>
          <span className="socket"><span aria-hidden="true" />Join the chapter</span>
        </a>
        <p className="notice">We’re an independent group. Our activities and opinions aren’t linked to Google, the corporation. Formerly the Google Developer Student Club.</p>
      </section>
    </main>
  </ClubPage>
}
