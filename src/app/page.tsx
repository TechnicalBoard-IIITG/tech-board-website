import { Fragment, type CSSProperties } from 'react'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-600.css'
import '@fontsource/workbench/latin-400.css'
import birds from '../../public/campus/birds.webp'
import city from '../../public/campus/city.webp'
import farHills from '../../public/campus/hills-far.webp'
import nearHills from '../../public/campus/hills-near.webp'
import street from '../../public/campus/street.webp'
import sun from '../../public/campus/sun.webp'
import { boards, clubArt, clubList, clubPath, names, orPending, boardPages, boardPath, slug, type Content } from '../content'
import { getContent } from '../content/store'
import { Poles } from '../clubs/Poles'
import { SignalHandoff } from '../clubs/SignalHandoff'
import { Terminal } from '../Terminal'
import { HomepageMotion } from '../homepageMotion'
import '../site.css'

function Prompt({ command }: { command: string }) {
  return <div className="label" aria-hidden="true"><span className="prompt">~ $</span> {command}</div>
}

// Back to front. site.css places each layer within the 1440 × 957 artwork.
const layers = Object.entries({
  sun, birds, 'hills-far': farHills, 'hills-near': nearHills, city,
})

// The street image has its pole at x = 1116. It is drawn 40 units further left,
// in slices, so the wires on each side stretch to stay attached.
const slices = [
  { area: 'M0 300H1100V731H1175V300H1440V772H0Z' },
  { area: 'M0 0H991V300H0Z', transform: 'scale(.9596 1)' },
  { area: 'M1241 0H1440V300H1241Z', transform: 'matrix(1.202 0 0 1 -290.88 0)' },
  { area: 'M990 0H1242V300H1175V731H1100V300H990Z', transform: 'translate(-40)' },
]

function Street() {
  return <svg data-layer="street" viewBox="0 0 1440 772" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <clipPath id="street-silhouette">
        {/* Exclude the lower arches and their leads from the campus artwork. */}
        <path clipRule="evenodd" d="
          M0 0 H1440 V772 H0 Z
          M1105 248 L1086 255 V450 H1068 L938 650 L955 670 L968 665 L977 651 H1098 V455 H1104 Z
          M1127 252 L1133 251 L1145 255 L1166 257 V458 H1134 V260 L1127 256 Z
          M1172 474 H1200 L1309 612 V638 L1297 634 L1172 493 Z
        " />
      </clipPath>
      <image id="street" href={street.src} width={street.width} height={street.height} clipPath="url(#street-silhouette)" />
      {slices.map(({ area }, i) => <clipPath key={i} id={'street-' + i}><path d={area} /></clipPath>)}
    </defs>
    {slices.map(({ transform }, i) => <use key={i} href="#street" transform={transform} clipPath={`url(#street-${i})`} />)}
    <path d="M1099 98 V463 M1121 98 V463" strokeWidth="2" />
  </svg>
}

// The shaft, crossarms and braces again, above the signals so each one passes behind.
function Pole() {
  return <svg data-layer="pole" viewBox="0 0 1440 772" preserveAspectRatio="none" aria-hidden="true">
    <path d="M1005 103L1070 164M1146 103L1081 164" strokeWidth="6" />
    <path fill="var(--ink)" stroke="none" d="M1069 42h14l4 230h-21zM952 94h248v9H952zM974 168h204v8H974zM1046 240h60v7h-60z
      M965 78h10v16h-10zM1015 78h10v16h-10zM1125 78h10v16h-10zM1177 78h10v16h-10zM985 152h10v16h-10zM1155 152h10v16h-10z" />
  </svg>
}

// Artwork coordinates shared by links and their current. Phones use the second
// position on the same wire, inside the cropped view. Each route runs from the
// node through its control point to the pole.
const cables = [
  { nodes: [[595, 272], [695, 275.5]], routes: ['Q811 282 1076 270', 'Q866 280 1076 270'] },
  { nodes: [[730, 197], [770, 197.5]], routes: ['Q886 198 1076 188', 'Q923 197 1076 188'] },
  { nodes: [[865, 340], [850, 340]], routes: ['Q970 340 1076 333', 'Q963 340 1076 333'] },
  { nodes: [[960, 235], [930, 237]], routes: ['Q1018 232 1076 226', 'Q1018 232 1076 226'] },
]

function cablePosition([[x, y], [phoneX, phoneY]]: number[][]) {
  return {
    '--x': (x / 1440) * 100 + '%',
    '--y': (y / 957) * 100 + '%',
    '--phone-x': (phoneX / 1440) * 100 + '%',
    '--phone-y': (phoneY / 957) * 100 + '%',
  } as CSSProperties
}

type Props = { content: Content }

function Cables({ content }: Props) {
  return <div className="cables">
    <svg viewBox="0 0 1440 957" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 150 Q480 267 960 235 Q1018 232 1076 226" />
    </svg>
    {clubList(content).map((club, index) => {
      const { nodes, routes } = cables[index]
      return <Fragment key={club.id}>
        <a className="connection" href={'#' + club.id} aria-label={club.name} style={cablePosition(nodes)}>
          <span aria-hidden="true">{club.short}</span>
        </a>
        <svg viewBox="0 0 1440 957" preserveAspectRatio="none" aria-hidden="true">
          {nodes.map(([x, y], i) =>
            <path key={i} className={i ? 'phone' : 'wide'} d={`M${x} ${y} ${routes[i]}`} pathLength="100" />
          )}
        </svg>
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

export default async function Home() {
  const content = await getContent()
  return <>
    <HomepageMotion />
    <SignalHandoff />
    <Header content={content} />
    <main id="main">
      <div className="intro split">
        <div>
          <h2>on the wire</h2>
          <p>{content.intro}</p>
          <div className="links">
            {boardPages.map(id => <a key={id} className="enter" href={boardPath(id)}><span className="node" aria-hidden="true" />{id}</a>)}
          </div>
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
