import type { Metadata, Viewport } from 'next'
import '@fontsource/ibm-plex-mono/latin-700.css'
import { Arrival, ClubNav, ClubPage } from '../../clubs/ClubPage'
import { Judge } from '../../clubs/Judge'
import { clubs, email, pending } from '../../content'
import '../../clubs/programming.css'

export const metadata: Metadata = {
  title: 'Programming Club, IIIT Guwahati',
  description: clubs[0].description,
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

const jobs = [
  ['Contests', 'Timed problem sets against your friends. The first one is always the hardest to turn up for.'],
  ['Workshops', 'Sit down with a laptop, leave having written something that runs.'],
  ['Projects', 'Build software in a team, with code review and merge conflicts included.'],
  ['Guest lectures', 'People from industry on what they work on and how they work.'],
]

// Panels hinge on their creases, so clubMotion can open each strip fold by fold.
function Strip({ k, y }: { k: number, y: number }) {
  const count = 2 ** k
  const width = 350 / count
  return <g className="strip" data-folds={k}>
    {Array.from({ length: count }, (_, i) => <rect key={i} className="panel" x={70 + i * width} y={y} width={width} height="28" />)}
    <path className="outline" d={`M70 ${y}h350v28H70z`} />
    {Array.from({ length: count - 1 }, (_, i) => <path key={i} className="crease" d={`M${70 + (i + 1) * width} ${y}v28`} />)}
    <text x="0" y={y + 20}>k = {k}</text>
  </g>
}

export default function Programming() {
  return <ClubPage id="programming">
    <div className="printer">
      <svg className="overhead" viewBox="0 0 1440 124" aria-hidden="true">
        <g><path d="M-1300 60Q-660 130 -20 26Q330 150 640 70" /><path d="M-1300 82Q-660 152 -20 48Q330 176 640 84" /><path d="M640 70Q700 60 716 122" /><path d="M640 84Q684 84 700 122" /></g>
        <path className="post" d="M634 60h12v34h-12zM-26 16h12v44h-12z" />
        <path className="pulse" d="M578 84Q610 78 640 70Q700 60 716 122" pathLength="100" />
      </svg>
      <Arrival />
      <div className="case">
        <span className="status"><span className="lamp" aria-hidden="true" /><span className="ready">READY</span><span className="busy">PRINTING</span></span>
        <ClubNav sections={[['problem', 'Problem'], ['jobs', 'What we run'], ['queue', 'Queue'], ['join', 'Join']]} />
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
              <p>A student club for coding and building software. Every skill level is welcome, including none yet.</p>
              <pre>{`JOB ....... PROGCLUB
OWNER ..... TECHNICAL BOARD
COPIES .... 1 PER STUDENT
SKILL ..... ANY`}</pre>
            </div>
          </header>

          <section id="problem" className="panel">
            <h2>A. Paper folding</h2>
            <div className="pair">
              <div className="statement">
                <p>Take a long strip of paper. Fold it in half <strong>k</strong> times, always the same way, then open it flat. How many creases does it have?</p>
                <p>Answer with a formula in <strong>k</strong>. You can use + - * / ^ and brackets.</p>
                <svg viewBox="0 0 440 168" role="img" aria-label="One fold leaves 1 crease, two folds leave 3">
                  <Strip k={0} y={14} /><Strip k={1} y={70} /><Strip k={2} y={126} />
                </svg>
              </div>
              <Judge />
            </div>
          </section>

          <section id="jobs" className="panel">
            <h2>What we run</h2>
            <div className="jobs">{jobs.map(([name, about]) => <div key={name} className="print"><h3>{name}</h3><p>{about}</p></div>)}</div>
          </section>

          <section id="queue" className="panel">
            <h2>Print queue</h2>
            <ol>{['Next contest', 'Next workshop', 'Next guest lecture'].map((job, i) =>
              <li key={job} className="print"><strong>{i ? 'QUEUED' : 'PRINTING'}</strong><span>{job}</span><span>{pending}</span></li>)}
            </ol>
          </section>

          <div className="gamosa" role="img" aria-label="A gamosa border printed in X characters"><pre>{weave}</pre></div>

          <section id="join" className="panel">
            <h2>Tear here and turn up</h2>
            <div className="pair">
              <div><p>You don’t need a rating or a finished project. Write to the gymkhana and ask for the Programming Club, or find a coordinator on campus.</p>
                <a className="button" href={'mailto:' + email}>{email}</a></div>
              <div><p>COORDINATORS</p><p><strong>{pending}</strong></p>
                <a href={clubs[0].links[0][1]}>Club page on iiitg.ac.in</a>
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
