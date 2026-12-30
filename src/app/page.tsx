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
import { boards, clubArt, clubList, clubPath, names, orPending, boardPages, boardPath, pageName, slug, clubTitle, writeTo, type Content } from '../content'
import { getContent } from '../content/store'
import { Poles } from '../clubs/Poles'
import { StudentLogin } from '../StudentLogin'
import { Terminal } from '../Terminal'
import { HomepageMotion } from '../homepageMotion'
import '../site.css'

function Prompt({ command }: { command: string }) {
  return <div className="label" aria-hidden="true"><span className="prompt">~ $</span> {command}</div>
}

// Back to front. site.css places each layer within the 1440 × 957 artwork.
const layers = Object.entries({ sun, 'hills-far': farHills, 'hills-near': nearHills, city })

// The rest of the scene is drawn in the same 1440 × 957 units. The pole stands at x = 900.
const topWires = [
  // One wire per insulator on the top crossarm, seen left and right of the pole.
  [[0, 92], [450, 226], [794, 176], [1150, 222], [1440, 174]], [[0, 103], [470, 238], [844, 176], [1160, 230], [1440, 180]],
  [[0, 119], [510, 240], [954, 176], [1190, 222], [1440, 185]], [[0, 133], [550, 238], [1006, 176], [1230, 216], [1440, 191]],
]
const wires = [
  ...topWires.map(([a, b, c, d, e]) => `M${a}Q${b} ${c}Q${d} ${e}`),
  // The bracket.
  'M0 258Q500 404 890 391', 'M0 292Q470 442 890 398', 'M910 394Q1180 424 1440 360',
]
// Wires that carry links: the far end, control and end at the pole, and the x of each link, scattered
// on purpose. The first wire on each side ends on the second crossarm, the next on the shaft and the
// last on the bracket.
const linkWires: { wire: number[][], stops: Record<string, number> }[] = [
  { wire: [[0, 172], [430, 262], [816, 250]], stops: { programming: 440, technocrats: 706 } },
  { wire: [[0, 208], [470, 352], [896, 322]], stops: { mavericks: 566, gdg: 790 } },
  { wire: [[1440, 222], [1220, 268], [984, 250]], stops: { entropy: 1096, writeups: 1338 } },
  { wire: [[1440, 300], [1180, 350], [904, 322]], stops: { events: 1012, projects: 1204, resources: 1380 } },
  { wire: [[1440, 372], [1180, 440], [904, 396]], stops: { team: 1056 } },
]
const curve = ([a, b, c]: number[][]) => `M${a}Q${b} ${c}`

// Where a wire is at x, and the stretch of it from there to its last point.
function along([a, b, c]: number[][], x: number) {
  const bend = c[0] - 2 * b[0] + a[0]
  const slope = b[0] - a[0]
  const t = (Math.sign(slope) * Math.sqrt(slope ** 2 - bend * (a[0] - x)) - slope) / bend
  const mix = (from: number[], to: number[]) => from.map((value, i) => +(value + (to[i] - value) * t).toFixed(2))
  const rest = mix(b, c)
  const point = mix(mix(a, b), rest)
  return { point, route: curve([point, rest, c]) }
}

const sittingBirds = [
  ...[1088, 1116, 1196, 1290].map(x => along(topWires[0].slice(2), x).point),
  ...[430, 456].map(x => along(topWires[2].slice(0, 3), x).point),
]
const flyingBirds = [
  [1128, 440, .8], [1156, 452, 1.1], [1186, 438, .7], [1216, 450, 1.2], [1250, 436, .8], [1284, 448, 1],
  [1318, 430, 1.2], [1352, 446, .8], [1384, 428, 1], [1410, 452, .7], [1326, 500, .9], [1368, 518, .7],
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
      <g id="pole" transform="translate(-100)">
        <path d="M929 194L994 255M1071 194L1006 255" strokeWidth="6" />
        <path d="M1028 194V559M1045 194V559" strokeWidth="2" />
        <path fill="var(--ink)" stroke="none" d="M993 133h14L1013 823H987zM876 185h248v9H876zM898 259h204v8H898zM970 393h60v7h-60z
          M889 169h10v16h-10zM939 169h10v16h-10zM1049 169h10v16h-10zM1101 169h10v16h-10zM911 243h10v16h-10zM1079 243h10v16h-10z
          M1016 559H1056V637H1016zM1024 551h8v10h-8zM1041 551h8v10h-8z" />
      </g>
    </defs>
    <image href={street.src} y="91" width={street.width} height={street.height} clipPath="url(#rooftops)" />
    <g strokeWidth="1.75">{[...wires, ...linkWires.map(({ wire }) => curve(wire))].map(d => <path key={d} d={d} />)}</g>
    {sittingBirds.map(([x, y]) =>
      <path key={x} transform={`translate(${x} ${y})`} fill="var(--ink)" stroke="none" d="M-12 3L-4-5Q-1-12 3-12Q5-17 10-16L13-13L10-12Q11-4 3 0Q-3 2-12 3zM0-2h2v4H0z" />)}
    <use href="#pole" />
  </svg>
}

// The top of the pole again, above the signals so each one passes behind.
function Pole() {
  return <svg data-layer="pole" viewBox="0 0 1440 957" preserveAspectRatio="none" aria-hidden="true">
    <clipPath id="pole-top"><path d="M760 120H1040V420H760z" /></clipPath>
    <use href="#pole" clipPath="url(#pole-top)" />
  </svg>
}

type Props = { content: Content }

function Cables({ content }: Props) {
  // Clubs hang left of the pole and board pages right of it. site.css hides them on phones.
  const links: Record<string, { href: string, name?: string, short: string }> = Object.fromEntries([
    ...clubList(content).map(({ id, name, short }) => [id, { href: clubPath(id), name, short }]),
    ...boardPages.map(id => [id, { href: boardPath(id), short: pageName(id) }]),
  ])
  return <div className="cables">
    {linkWires.map(({ wire, stops: places }, i) => {
      const stops = Object.entries(places).map(([id, x]) => ({ ...links[id], ...along(wire, x) }))
      const end = wire[2][0]
      const farthest = stops[wire[0][0] < end ? 0 : stops.length - 1]
      return <Fragment key={i}>
        <svg className="current" viewBox="0 0 1440 957" preserveAspectRatio="none" aria-hidden="true">
          {/* The same dashes and speed on every wire. */}
          <path d={farthest.route} pathLength={Math.abs(farthest.point[0] - end) / 4} />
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
      <StudentLogin page="home" />
    </div>
  </header>
}

function Clubs({ content }: Props) {
  return <section id="clubs">
    <Prompt command="cat clubs/*" />
    <h2>{content.pages.home.clubsTitle}</h2>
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
    <p>{content.pages.home.gymkhana}</p>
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
  const { contact: { note, address, links, roles }, pages: { home } } = content
  const people = [
    ...roles.map(({ role, name }) => [role, orPending(name)]),
    ...clubList(content).map(club => [clubTitle(club), names(club.coordinators)]),
  ]
  return <footer id="contact">
    <Prompt command="who" />
    <div className="split">
      <div>
        <h2>{home.contactTitle}</h2>
        <p>{note}</p>
        <a href={writeTo('A question')}>write to the board</a>
        <a className="institute-link" href="https://www.iiitg.ac.in/">iiitg.ac.in</a>
        {links.length > 0 && <div className="links">{links.map(({ label, url }, i) => <a key={i} href={url}>{label}</a>)}</div>}
      </div>
      <dl>
        {people.map(([role, name]) => <div key={role}><dt>{role}</dt><dd>{name}</dd></div>)}
      </dl>
    </div>
    <address>{address}</address>
  </footer>
}

export default async function Home() {
  const content = await getContent()
  return <>
    <HomepageMotion />
    <Header content={content} />
    <main id="main">
      <div className="intro split">
        <div>
          <h2>{content.pages.home.wireTitle}</h2>
          <p>{content.intro}</p>
          <p>{content.pages.home.more}</p>
          <ul className="pages">
            {boardPages.map(id => <li key={id}><a href={boardPath(id)}><strong>{pageName(id)}</strong><span>{content.pages[id].note}</span></a></li>)}
          </ul>
        </div>
        <Terminal clubs={clubList(content)} boards={boards(content)} events={content.events} festival={content.entropy.about} />
      </div>
      <Clubs content={content} />
      <Entropy content={content} />
      <Gymkhana content={content} />
    </main>
    <Contact content={content} />
  </>
}
