import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import '@fontsource/saira-semi-condensed/latin-500.css'
import '@fontsource/saira-semi-condensed/latin-600.css'
import '@fontsource/saira-semi-condensed/latin-700.css'
import '@fontsource/saira-stencil-one/latin-400.css'
import { Arrival, ClubNav, ClubPage, WireNode } from '../../clubs/ClubPage'
import { ModelKit, PartShapes } from '../../clubs/ModelKit'
import { host, names, orPending, upNext } from '../../content'
import { getContent } from '../../content/store'
import '../../clubs/technocrats.css'

export async function generateMetadata(): Promise<Metadata> {
  const { clubs } = await getContent()
  return { title: 'Technocrats, IIIT Guwahati', description: clubs.technocrats.description }
}
export const viewport: Viewport = { themeColor: '#f1f0ea' }

function pegs(want: boolean) {
  let d = ''
  for (let row = 0; row < 16; row++) for (let column = 0; column < 15; column++) {
    const y = Math.abs(row - 7.5)
    const m = Math.abs(column - 7) + y
    const on = y > 7 ? column % 2 === 0 : m < 2 || (m > 3 && m < 5) || (m > 6 && m < 8)
    if (on === want) d += `M${(column * 7.733 + 0.87).toFixed(2)} ${(row * 7.75 + 3.87).toFixed(2)}a3 3 0 1 0 6 0a3 3 0 1 0-6 0`
  }
  return d
}

const hot = '#ff6a2b'
const arms = (color?: string) => <>
  <use href="#p-arm" x="-112" y="224" color={color} /><use href="#p-arm" x="112" y="224" color={color} />
</>
const steps: [string, string, string, ReactNode][] = [
  ['Robotics makes it move', 'Motors, sensors and the patience to find out which wire is loose. Build something that crosses the room by itself.',
    'Arms and legs, highlighted', <><use href="#p-legs" y="440" color={hot} />{arms(hot)}</>],
  ['The Internet of Things lets it talk', 'Small boards that read the world and send what they find. Put one in a room, a field or a drain and see what it tells you.',
    'The core joins the arms and legs', <><use href="#p-legs" y="440" />{arms()}<use className="fit" href="#p-core" y="236" color={hot} /></>],
  ['Blockchain keeps it honest', 'Shared records that nobody can quietly edit. Learn how they work, then decide where they’re worth using.',
    'A chain belt and head complete the robot', <><use href="#p-legs" y="440" />{arms()}<use href="#p-core" y="236" /><use className="fit" href="#p-chain" y="338" color={hot} /><use className="fit" href="#p-head" y="104" /></>],
]

const cautions: [string, ReactNode][] = [
  ['Unplug it before you solder it.', <path key="bolt" className="mark" d="M34 17L24 36h8l-3 12 12-18h-8z" fill="#16285a" stroke="none" />],
  ['Blinking is good. Smoke is not.', <path key="smoke" className="mark" d="M24 47q-6-7 1-12t0-11M33 47q-6-7 1-12t0-11M42 47q-6-7 1-12" fill="none" strokeLinecap="round" />],
  ['Do not build alone. Two heads fit more parts.', <path key="alert" className="mark" d="M32 20v17M32 46v.1" strokeWidth="7" strokeLinecap="round" />],
]

export default async function Technocrats() {
  const { clubs, contact: { email } } = await getContent()
  const club = clubs.technocrats
  return <ClubPage id="technocrats">
    <PartShapes />
    <header className="panel">
      <ClubNav sections={[['kit', 'The kit'], ['steps', 'Steps'], ['box', 'In the box'], ['join', 'Join']]} />
      <div className="line">
        <svg viewBox="0 0 1440 90" aria-hidden="true">
          <g fill="none" stroke="#16285a" strokeWidth="2"><path d="M-20 34Q700 100 1360 32" /><path d="M-20 18Q700 82 1408 32" /><path d="M1360 32Q1420 52 1470 40" /><path d="M1408 32Q1440 42 1470 30" /></g>
          <path className="pulse" d="M266 55Q780 82 1360 32" pathLength="100" />
          <path d="M1380 2h9l2 2000h-13zM1346 32h77v7h-77zM1356 20h8v14h-8zM1404 20h8v14h-8z" fill="#16285a" />
        </svg>
        <Arrival />
        <WireNode x="55.56%" y="calc(100vw * 53.9 / 1440)" />
        <WireNode x="76.39%" y="calc(100vw * 53.4 / 1440)" />
      </div>
      <h1>Technocrats</h1>
      <p>{club.intro}</p>
    </header>

    <main id="main">
      <section id="kit" className="panel"><ModelKit /></section>

      <section id="steps" className="panel" aria-label="Steps">
        {steps.map(([name, about, label, drawing], i) => <article key={name}>
          <div className="number">{i + 1}</div>
          <svg viewBox="0 0 360 540" role="img" aria-label={label}>
            <g transform="translate(180 0)" color="#fff">{drawing}</g>
            {i === 0 && <path d="M180 130v210M90 170h180" fill="none" stroke="#16285a" strokeWidth="3" strokeDasharray="8 8" />}
          </svg>
          <h3>{name}</h3>
          <p>{about}</p>
        </article>)}
      </section>

      <section className="cautions" aria-label="Cautions">
        {cautions.map(([text, mark]) => <div key={text}>
          <svg width="64" height="58" viewBox="0 0 64 58" aria-hidden="true" stroke="#16285a" strokeWidth="4" strokeLinejoin="round">
            <path d="M32 4L61 54H3z" fill="#f1f0ea" />{mark}
          </svg>
          <span>{text}</span>
        </div>)}
      </section>

      <section id="box" className="pair panel">
        <div>
          <h2>In the box</h2>
          <dl>{club.offerings.map(({ name, about }) => <div key={name}><dt>{name}</dt><dd>{about}</dd></div>)}</dl>
        </div>
        <div>
          <h2>Next build</h2>
          <ul>{upNext(club).map(({ title, when }, i) => <li key={i}><strong>{title}</strong><span>{orPending(when)}</span></li>)}</ul>
        </div>
      </section>

      <svg className="gamosa" role="img" aria-label="A gamosa border moulded in plastic pegs">
        <defs>
          <pattern id="pegs-off" width="116" height="124" patternUnits="userSpaceOnUse"><path d={pegs(true) + pegs(false)} fill="#d8dce2" /></pattern>
          <pattern id="pegs-on" width="116" height="124" patternUnits="userSpaceOnUse"><path d={pegs(true)} fill="#c42a22" /></pattern>
        </defs>
        <rect width="100%" height="124" fill="url(#pegs-off)" />
        <rect className="woven" width="100%" height="124" fill="url(#pegs-on)" />
      </svg>

      <section id="join" className="pair panel">
        <div>
          <h2>One part missing: you</h2>
          <p>{club.join}</p>
          <div className="actions">
            {club.links.slice(1).map(({ label, url }) => <a key={url} className="button" href={url}>{label}</a>)}
            <a className="button hollow" href={'mailto:' + email}>{email}</a>
          </div>
        </div>
        <div>
          <p><strong>Coordinators</strong><br />{names(club.coordinators)}</p>
          <a href={club.links[0].url}>Club page on {host(club.links[0].url)}</a>
          <p>Technical Board, IIIT Guwahati</p>
        </div>
      </section>
    </main>
  </ClubPage>
}
