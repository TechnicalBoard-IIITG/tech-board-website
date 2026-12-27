import type { Metadata, Viewport } from 'next'
import '@fontsource/ibm-plex-mono/latin-700.css'
import '@fontsource/ibm-plex-sans/latin-400.css'
import '@fontsource/ibm-plex-sans/latin-600.css'
import '@fontsource/ibm-plex-sans/latin-700.css'
import { Catalogue } from '../../clubs/Catalogue'
import { Arrival, ClubNav, ClubPage } from '../../clubs/ClubPage'
import { getContent } from '../../content/store'
import '../../clubs/resources.css'

export const metadata: Metadata = {
  title: 'Resources, IIIT Guwahati Technical Board',
  description: 'Good places to learn programming, robotics, machine learning and web development, picked for each technical club.',
}
export const viewport: Viewport = { themeColor: '#dcd5e4' }

export default async function Resources() {
  const { resources, contact: { email } } = await getContent()
  return <ClubPage id="resources">
    <header className="panel">
      <ClubNav sections={[['catalogue', 'Catalogue'], ['add', 'Add a card']]} />
      <div className="line">
        <svg viewBox="0 0 1440 100" aria-hidden="true">
          <g fill="none" stroke="#17131f" strokeWidth="2"><path d="M-20 26Q660 104 1292 30" /><path d="M-20 8Q660 84 1346 30" /><path d="M-20 44Q640 122 1306 66" /><path d="M1292 30Q1380 56 1460 36" /><path d="M1346 30Q1400 46 1460 24" /></g>
          <path d="M1314 -8h10l4 2000h-18zM1274 30h90v7h-90zM1288 66h62v6h-62zM1288 18h8v14h-8zM1342 18h8v14h-8zM1302 55h7v13h-7z" fill="#17131f" />
          <path className="pulse" d="M388 42Q880 72 1346 30" pathLength="100" />
        </svg>
        <Arrival />
      </div>
      <h1>Resources</h1>
      <p>Good places to learn, picked for each club and filed on cards. Open a drawer, or search the lot.</p>
    </header>

    <main id="main">
      <section id="catalogue" aria-label="Catalogue">
        <svg className="gamosa" aria-hidden="true">
          <defs><pattern id="gamosa" width="76" height="62" patternUnits="userSpaceOnUse">
            <path d="M38 8L72 31L38 54L4 31zM38 18L19 31L38 44L57 31z" fillRule="evenodd" /><path d="M38 25L47 31L38 37L29 31zM0 0H76V3H0zM0 59H76V62H0zM0 7H13L0 16zM76 7V16L63 7zM0 55V46L13 55zM76 55H63L76 46z" />
          </pattern></defs>
          <rect className="woven" width="100%" height="62" fill="url(#gamosa)" />
        </svg>
        <Catalogue cards={resources} />
      </section>

      <section id="add" className="pair panel">
        <div>
          <h2>Found something better?</h2>
          <p>Tell us what it is, who it’s for and why it worked for you. If a club likes it, it gets a card.</p>
          <a className="button" href={`mailto:${email}?subject=A%20card%20for%20the%20resources%20page`}>Email us a card</a>
        </div>
        <div className="blank" aria-hidden="true">
          <svg viewBox="-20 -20 540 350">
            <g><path d="M12 22h470v284H12z" transform="rotate(-4 250 160)" fill="#a99cbd" stroke="#17131f" strokeWidth="4" /></g>
            <g>
              <path d="M12 12h476v286H12z" fill="#fffefb" stroke="#17131f" strokeWidth="4" /><path d="M12 72h476" stroke="#b51f35" strokeWidth="4" />
              <path d="M40 124h420M40 168h420M40 212h420" stroke="#8d81a5" strokeWidth="2" /><circle cx="250" cy="262" r="14" fill="#dcd5e4" stroke="#17131f" strokeWidth="4" />
              <text x="40" y="51">YOUR NAME HERE</text><text x="40" y="115">What it is</text><text x="40" y="159">Who it’s for</text><text x="40" y="203">Why it worked</text>
            </g>
          </svg>
        </div>
      </section>
    </main>
  </ClubPage>
}
