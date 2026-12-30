import type { Metadata, Viewport } from 'next'
import '@fontsource/ibm-plex-mono/latin-700.css'
import { Elsewhere } from '../../clubs/Elsewhere'
import { ClubNav, ClubPage } from '../../clubs/ClubPage'
import { Compiler } from '../../clubs/Compiler'
import { clubTitle, host, names, orPending, upNext, writeTo } from '../../content'
import { getContent } from '../../content/store'
import '../../clubs/programming.css'

export async function generateMetadata(): Promise<Metadata> {
  const { clubs } = await getContent()
  return { title: 'Programming Club, IIIT Guwahati', description: clubs.programming.description }
}
export const viewport: Viewport = { themeColor: '#aeb3a6' }

const glyphs: Record<string, string> = {
  P: '11110100011000111110100001000010000', R: '11110100011000111110101001001010001',
  O: '01110100011000110001100011000101110', G: '01111100001000010011100011000101111',
  A: '01110100011000111111100011000110001', M: '10001110111010110101100011000110001',
  I: '11111001000010000100001000010011111', N: '10001110011010110011100011000110001',
  C: '01111100001000010000100001000001111', L: '10000100001000010000100001000011111',
  U: '10001100011000110001100011000101110', B: '11110100011000111110100011000111110',
}

// Each letter is 5 by 7 squares, printed solid so the name reads at a glance.
function banner(word: string, top: number) {
  return [...word].map((char, k) => [...glyphs[char]].map((dot, i) =>
    dot === '1' ? `M${k * 6 + (i % 5)} ${top + Math.floor(i / 5)}h1.02v.94h-1.02z` : '').join('')).join('')
}

// A gamosa border built from X characters, 18 lines deep.
const weave = Array.from({ length: 18 }, (_, row) => Array.from({ length: 190 }, (_, column) => {
  const x = Math.abs((column % 34) - 17)
  const y = Math.abs(row - 8.5)
  const m = x * 0.62 + y
  const on = y > 8 || (y > 7 ? column % 2 === 0
    : m < 1.4 || (m > 3 && m < 4.6) || (m > 6 && m < 7.4 && column % 2 === 0) || (m > 9 && m < 10.6))
  return on ? 'X' : ' '
}).join('')).join('\n')

export default async function Programming() {
  const { clubs, pages: { programming: words } } = await getContent()
  const club = clubs.programming
  return <ClubPage id="programming">
    <div className="printer">
      <svg className="overhead" viewBox="0 0 1440 124" aria-hidden="true">
        <g><path d="M-1300 60Q-660 130 -20 26Q330 150 640 70" /><path d="M-1300 82Q-660 152 -20 48Q330 176 640 84" /><path d="M640 70Q700 60 716 122" /><path d="M640 84Q684 84 700 122" /></g>
        <path className="pulse" d="M578 84Q610 78 640 70Q700 60 716 122" pathLength="100" />
        <path className="post" d="M634 60h12v34h-12zM-26 16h12v44h-12z" />
      </svg>
      <div className="case">
        <span className="status"><span className="lamp" aria-hidden="true" /><span className="ready">READY</span><span className="busy">PRINTING</span></span>
        <ClubNav sections={[['compiler', 'Compiler'], ['jobs', 'What we run'], ['queue', 'Queue'], ['join', 'Join']]} club="programming" />
        <div className="slot" />
      </div>
    </div>

    <div className="feed"><div className="sheet">
      <main id="main">
        <div className="tractor" aria-hidden="true" />
        <div className="paper">
          <header className="panel">
            <p>IIIT GUWAHATI / TECHNICAL BOARD</p>
            <h1 aria-label="Programming Club">
              <svg viewBox="0 0 65 16" preserveAspectRatio="xMinYMid meet" aria-hidden="true"><path d={banner('PROGRAMMING', 0) + banner('CLUB', 9)} /></svg>
            </h1>
            <div className="pair">
              <p>{club.intro}</p>
              <pre>{`JOB ....... PROGCLUB
OWNER ..... TECHNICAL BOARD
COPIES .... 1 PER STUDENT
SKILL ..... ANY`}</pre>
            </div>
          </header>

          <section id="compiler" className="panel">
            <h2>{words.compilerTitle}</h2>
            <p>{words.compiler}</p>
            <Compiler server={process.env.SITE_MODE === 'server'} />
          </section>

          <section id="jobs" className="panel">
            <h2>{words.offeringsTitle}</h2>
            <div className="jobs">{club.offerings.map(({ name, about }) => <div key={name} className="print"><h3>{name}</h3><p>{about}</p></div>)}</div>
          </section>

          <section id="queue" className="panel">
            <h2>{words.queueTitle}</h2>
            <ol>{upNext(club).map(({ title, when }, i) =>
              <li key={i} className="print"><strong>{i ? 'QUEUED' : 'PRINTING'}</strong><span>{title}</span><span>{orPending(when)}</span></li>)}
            </ol>
          </section>

          <div className="gamosa" role="img" aria-label="A gamosa border printed in X characters"><pre>{weave}</pre></div>

          <section id="join" className="panel">
            <h2>{words.joinTitle}</h2>
            <div className="pair">
              <div><p>{club.join}</p>
                <a className="button" href={writeTo('Joining a club', clubTitle(club))}>Write to us</a></div>
              <div><p>COORDINATORS</p><p><strong>{names(club.coordinators)}</strong></p>
                <a href={club.links[0].url}>Club page on {host(club.links[0].url)}</a>
                <Elsewhere links={club.links.slice(1)} />
                <p>*** END OF JOB ***</p></div>
            </div>
          </section>
        </div>
        <div className="tractor" aria-hidden="true" />
      </main>
      <div className="torn" aria-hidden="true" />
    </div></div>
  </ClubPage>
}
