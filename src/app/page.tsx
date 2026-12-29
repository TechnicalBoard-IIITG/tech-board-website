import { Fragment } from 'react'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-600.css'
import '@fontsource/workbench/latin-400.css'
import city from '../../public/campus/city.webp'
import farHills from '../../public/campus/hills-far.webp'
import nearHills from '../../public/campus/hills-near.webp'
import street from '../../public/campus/street.webp'
import sun from '../../public/campus/sun.webp'
import { boards, clubArt, clubList, clubPath, names, orPending, boardPages, boardPath, slug, type BoardPageId, type Content } from '../content'
import { getContent } from '../content/store'
import { Poles } from '../clubs/Poles'
import { Terminal } from '../Terminal'
import { HomepageMotion } from '../homepageMotion'
import '../site.css'

function Prompt({ command }: { command: string }) {
  return <div className="label" aria-hidden="true"><span className="prompt">~ $</span> {command}</div>
}

// Back to front. site.css places each layer within the 1440 × 957 artwork.
const layers = Object.entries({ sun, 'hills-far': farHills, 'hills-near': nearHills, city })

// The rest of the scene is drawn in the same 1440 × 957 units. The pole stands at x = 1000.
const wires = [
  // Top crossarm, one wire per insulator.
  'M0 92Q500 226 894 176Q1200 222 1440 174', 'M0 103Q520 238 944 176Q1220 230 1440 180',
  'M0 119Q560 240 1054 176Q1260 222 1440 185', 'M0 133Q600 238 1106 176Q1290 216 1440 191',
  // Second crossarm, then the bracket. Each ends beside the wire that carries links.
  'M0 172Q480 290 916 250Q1220 308 1440 246', 'M1084 250Q1270 300 1440 254',
  'M0 228Q560 376 990 363Q1230 380 1440 318', 'M1010 372Q1240 392 1440 324',
]
// Wires with links on them: start, control and end at the pole.
const clubWire = [[0, 188], [560, 318], [996, 279]]
const pageWire = [[0, 262], [560, 414], [996, 370]]
const curve = ([a, b, c]: number[][]) => `M${a}Q${b} ${c}`

// Where a wire is at x, and the stretch of it from there to the pole.
function along([a, b, c]: number[][], x: number) {
  const bend = c[0] - 2 * b[0] + a[0]
  const slope = b[0] - a[0]
  const t = (Math.sqrt(slope ** 2 - bend * (a[0] - x)) - slope) / bend
  const mix = (from: number[], to: number[]) => from.map((value, i) => +(value + (to[i] - value) * t).toFixed(2))
  const rest = mix(b, c)
  const point = mix(mix(a, b), rest)
  return { point, route: curve([point, rest, c]) }
}

const sittingBirds = [[1168, 200], [1196, 201], [1258, 203], [1318, 198], [430, 178], [456, 181]]
const flyingBirds = [
  [1074, 414, .9], [1100, 398, .7], [1130, 414, 1.1], [1162, 402, .7], [1194, 418, 1.2], [1228, 403, .8],
  [1262, 421, .8], [1300, 406, 1.2], [1340, 380, .8], [1354, 440, .7], [1388, 408, 1],
]

function Birds() {
  return <svg data-layer="birds" viewBox="0 0 1440 957" preserveAspectRatio="none" aria-hidden="true">
    {flyingBirds.map(([x, y, size]) =>
      <path key={x} transform={`translate(${x} ${y}) scale(${size})`} d="M-15-3Q-8-8 0 1Q7-9 15-6Q8-4 3 4L-2 5Q-7-3-15-3z" />)}
  </svg>
}

function Street() {
  return <svg data-layer="street" viewBox="0 0 1440 957" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      {/* Only the rooftops and lamps come from the image. It has its own pole and wires, which are cut out. */}
      <clipPath id="rooftops"><path clipRule="evenodd" d="M0 591H1092V823H1204V591H1440V863H0Z
        M1036 591L938 741L955 761L968 756L977 742H1092V591Z M1204 591H1224L1309 703V729L1297 725L1204 620Z" /></clipPath>
      <g id="pole">
        <path d="M929 194L994 255M1071 194L1006 255" strokeWidth="6" />
        <path d="M1028 194V559M1045 194V559" strokeWidth="2" />
        <path fill="var(--ink)" stroke="none" d="M993 133h14L1013 823H987zM876 185h248v9H876zM898 259h204v8H898zM970 365h60v7h-60z
          M889 169h10v16h-10zM939 169h10v16h-10zM1049 169h10v16h-10zM1101 169h10v16h-10zM911 243h10v16h-10zM1079 243h10v16h-10z
          M1016 559H1056V637H1016zM1024 551h8v10h-8zM1041 551h8v10h-8z" />
      </g>
    </defs>
    <image href={street.src} y="91" width={street.width} height={street.height} clipPath="url(#rooftops)" />
    <g strokeWidth="1.75">{[...wires, curve(clubWire), curve(pageWire)].map(d => <path key={d} d={d} />)}</g>
    {sittingBirds.map(([x, y]) =>
      <path key={x} transform={`translate(${x} ${y})`} fill="var(--ink)" stroke="none" d="M-12 3L-4-5Q-1-12 3-12Q5-17 10-16L13-13L10-12Q11-4 3 0Q-3 2-12 3zM0-2h2v4H0z" />)}
    <use href="#pole" />
  </svg>
}

// The top of the pole again, above the signals so each one passes behind.
function Pole() {
  return <svg data-layer="pole" viewBox="0 0 1440 957" preserveAspectRatio="none" aria-hidden="true">
    <clipPath id="pole-top"><path d="M860 120H1140V420H860z" /></clipPath>
    <use href="#pole" clipPath="url(#pole-top)" />
  </svg>
}

type Props = { content: Content }

function Cables({ content }: Props) {
  // Both rows span the same 369 units.
  const rows = [
    { wire: clubWire, gap: 123, links: clubList(content).map(({ id, name, short }) => ({ href: '#' + id, name, short })) },
    { wire: pageWire, gap: 92.25, links: boardPages.map(id => ({ href: boardPath(id), name: undefined, short: id })) },
  ]
  return <div className="cables">
    {rows.map(({ wire, gap, links }) => {
      const stops = links.map((link, i) => ({ ...link, ...along(wire, 565 + i * gap) }))
      return <Fragment key={gap}>
        <svg className="current" viewBox="0 0 1440 957" preserveAspectRatio="none" aria-hidden="true">
          <path d={stops[0].route} pathLength="100" />
        </svg>
        {stops.map(({ href, name, short, point: [x, y], route }) => <Fragment key={href}>
          <a className="connection" href={href} aria-label={name} style={{ left: x / 14.4 + '%', top: y / 9.57 + '%' }}>
            <span>{short}</span>
          </a>
          <svg viewBox="0 0 1440 957" preserveAspectRatio="none" aria-hidden="true"><path d={route} /></svg>
        </Fragment>)}
      </Fragment>
    })}
  </div>
}

function Header({ content }: Props) {
  return <header id="top">
    <a className="skip" href="#main">Skip to content</a>
    <div className="campus">
      <div className="stage">
        {layers.map(([name, image]) =>
          <img key={name} data-layer={name} src={image.src} alt="" width={image.width} height={image.height} />
        )}
        <Birds />
        <Street />
        <div className="textile" />
        <Cables content={content} />
        <Pole />
      </div>
      <div className="welcome">
        <p>IIIT GUWAHATI</p>
        <h1>technical board.</h1>
        <a href="#main" aria-label="Scroll to content"><span aria-hidden="true">↓</span></a>
      </div>
    </div>
  </header>
}

function Clubs({ content }: Props) {
  return <section id="clubs">
    <Prompt command="cat clubs/*" />
    <h2>four clubs</h2>
    {clubList(content).map(club => <article key={club.id} id={club.id}>
      <pre aria-hidden="true">{clubArt[club.id]}</pre>
      <div>
        <h3>{club.name}</h3>
        <p>{club.description}</p>
        <div className="links">
          <a className="enter" href={clubPath(club.id)}><span className="node" aria-hidden="true" />Enter {club.short}</a>
          {club.links.map(({ label, url }) => <a key={url} href={url}>{label}</a>)}
        </div>
      </div>
    </article>)}
  </section>
}

function Entropy({ content: { entropy } }: Props) {
  return <section id="entropy">
    <Prompt command="man entropy" />
    <div className="split">
      <h2>entropy<span aria-hidden="true">{'\nentr py\ne tr py\ne t  p\n  t  p\n     .'}</span></h2>
      <div>
        <p>{entropy.about}</p>
        <p>{entropy.detail}</p>
        <ul>
          {entropy.activities.map(({ name }) =>
            <li key={name}>--{slug(name)}</li>
          )}
        </ul>
        <strong>next: {orPending(entropy.next)}</strong>
        <div className="links">
          <a className="enter" href={boardPath('entropy')}><span className="node" aria-hidden="true" />Enter Entropy</a>
          {entropy.links.map(({ label, url }) => <a key={url} href={url}>{label}</a>)}
        </div>
      </div>
    </div>
  </section>
}

function GymkhanaPoles() {
  // The first and last masts match the directory's 7.5% side padding.
  const firstMast = 75
  return <svg className="poles" viewBox="0 0 1000 568" preserveAspectRatio="none" aria-hidden="true">
    {[
      { className: 'desktop-masts', columns: 4 },
      { className: 'mobile-masts', columns: 2 },
    ].map(({ className, columns }) =>
      <Poles key={className} id={className} className={className} first={firstMast} spacing={(1000 - 2 * firstMast) / columns} count={columns + 1} height={568} />)}
  </svg>
}

function Gymkhana({ content }: Props) {
  const directory = Object.entries(boards(content))
  const clubs = clubList(content)
  return <section id="gymkhana">
    <Prompt command="tree ~/gymkhana" />
    <h2>{directory.flatMap(([, members]) => members).length} clubs, one wire</h2>
    <p>The Technical Board is one of four boards under the Students’ Gymkhana Council.</p>
    <div className="directory">
      <GymkhanaPoles />
      {directory.map(([name, members]) => <div key={name}>
        <h3>{name}/</h3>
        <ul>
          {members.map((member, i) => <li key={member}>
            {name === 'technical' ? <a href={'#' + clubs[i].id}>{member}</a> : member}
          </li>)}
        </ul>
      </div>)}
    </div>
  </section>
}

function Contact({ content }: Props) {
  const { contact: { note, email, address, roles } } = content
  const people = [
    ...roles.map(({ role, name }) => [role, orPending(name)]),
    ...clubList(content).map(club => [club.name.split(',')[0], names(club.coordinators)]),
  ]
  return <footer id="contact">
    <Prompt command="who" />
    <div className="split">
      <div>
        <h2>connect</h2>
        <p>{note}</p>
        <a href={'mailto:' + email}>{email}</a>
        <a className="institute-link" href="https://www.iiitg.ac.in/">iiitg.ac.in</a>
      </div>
      <dl>
        {people.map(([role, name]) => <div key={role}><dt>{role}</dt><dd>{name}</dd></div>)}
      </dl>
    </div>
    <address>{address}</address>
  </footer>
}

const pageNotes: Record<BoardPageId, string> = {
  entropy: 'The annual tech festival, held every Monsoon Semester.',
  events: 'Contests, workshops and talks, month by month.',
  projects: 'Software, robots and models built by students.',
  team: 'Who runs the board, and how to write to them.',
  resources: 'Good places to learn, picked for each club.',
}

export default async function Home() {
  const content = await getContent()
  return <>
    <HomepageMotion />
    <Header content={content} />
    <main id="main">
      <div className="intro split">
        <div>
          <h2>on the wire</h2>
          <p>{content.intro}</p>
          <p>Each club has its own page, with what it runs and how to join. The rest of the board starts here.</p>
          <ul className="pages">
            {boardPages.map(id => <li key={id}><a href={boardPath(id)}><strong>{id}</strong><span>{pageNotes[id]}</span></a></li>)}
          </ul>
        </div>
        <Terminal clubs={clubList(content)} boards={boards(content)} events={content.events} festival={content.entropy.about} email={content.contact.email} />
      </div>
      <Clubs content={content} />
      <Entropy content={content} />
      <Gymkhana content={content} />
    </main>
    <Contact content={content} />
  </>
}
