import type { CSSProperties } from 'react'
import type { Metadata, Viewport } from 'next'
import { BoardPage, Prompt } from '../../board/BoardPage'
import { Eye } from '../../board/Eye'
import { Letter } from '../../board/Letter'
import { Arrival, WireNode } from '../../clubs/Arrival'
import { clubList, orPending, type Person } from '../../content'
import { getContent } from '../../content/store'

export const metadata: Metadata = {
  title: 'Team, IIIT Guwahati Technical Board',
  description: 'The students and faculty who run the Technical Board of IIIT Guwahati, and how to write to them.',
}
export const viewport: Viewport = { themeColor: '#e6e2e8' }

const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
// How far each camera hangs below the wire.
const drops = [16, 44, 2, 32, 12, 38, 8, 30, 0, 42]
const nobody: Person = { name: '', photo: '' }

export default async function Team() {
  const content = await getContent()
  const { contact: { roles, email, address } } = content
  const clubs = clubList(content).map(club => ({ role: club.name.split(',')[0], people: club.coordinators }))
  // Every club keeps two places, so gaps show until names are confirmed.
  const people = [...roles, ...clubs.flatMap(({ role, people }) =>
    Array.from({ length: Math.max(2, people.length) }, (_, i) => ({ role, ...(people[i] ?? nobody) })))]
  return <BoardPage id="team">
    <section className="hero" aria-label="Team">
      <div className="wires">
        <svg viewBox="0 0 1440 700" aria-hidden="true">
          <g><path d="M-20 90Q500 206 1045 190Q1280 200 1460 110M-20 60Q500 176 1045 170Q1280 190 1460 80M1030 170q-10 200 0 500M1060 188q12 200 0 500" /></g>
          <path className="pulse" d="M-20 60Q500 176 1045 170" pathLength="100" />
        </svg>
        <Arrival />
        <WireNode x="52.78%" y="27.04%" />
        <WireNode x="90.28%" y="21.31%" />
      </div>
      <div className="stage">
        <div className="pitch">
          <h1>who’s on<br />the wire</h1>
          <p>The students and faculty who run the Technical Board. You can see them. They can see you.</p>
        </div>
        <div className="monitor">
          <div className="case"><div className="glass"><Eye /></div><p><span>cam {people.length}: you</span><span><span className="lamp" aria-hidden="true" />live</span></p></div>
          <div className="stand" aria-hidden="true" />
        </div>
      </div>
    </section>
    <section id="people" className="panel light">
      <svg className="line" viewBox="0 0 1440 150" preserveAspectRatio="none" aria-hidden="true"><path d="M-20 30Q360 120 720 44Q1080 124 1460 26M-20 52Q360 142 720 60Q1080 146 1460 48" fill="none" stroke="#17131f" strokeWidth="1.6" vectorEffect="non-scaling-stroke" /></svg>
      <div><Prompt>who --all</Prompt><h2 className="rise">{words[people.length] ?? people.length} on the line</h2></div>
      <div className="cameras" data-stagger="-50">
        {people.map(({ role, name, photo }, i) => <article key={i} style={{ '--drop': drops[i % 10] + 'px', '--sway': i % 3 } as CSSProperties}>
          <div className="camera">
            <svg viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true"><path d="M14 0Q8 60 16 100M27 0Q32 50 24 100" fill="none" stroke="#17131f" strokeWidth="1.8" vectorEffect="non-scaling-stroke" /></svg>
            <div className="portrait">{photo ? <img src={photo} alt={'Portrait of ' + name} loading="lazy" /> : <span aria-hidden="true">no picture yet</span>}</div>
            <p className="cam" aria-hidden="true">cam {String(i).padStart(2, '0')}<span className="lamp" /></p>
            <h3>{orPending(name)}</h3>
            <p>{role}</p>
          </div>
        </article>)}
      </div>
    </section>
    <section id="join" className="panel guided">
      <Prompt>mail techboard</Prompt>
      <h2>say something</h2>
      <Letter people={[...roles, ...clubs].map(({ role }) => role)} email={email} address={address} />
    </section>
  </BoardPage>
}
