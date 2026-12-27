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
import { boards, clubPath, clubs, email, festival } from '../content'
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
    </defs>
    <image href={street.src} width={street.width} height={street.height} clipPath="url(#street-silhouette)" />
    <path d="M1096 151 L1110 164 M1135 151 L1121 164" strokeWidth="7" />
    <path d="M1139 98 V463 M1161 98 V463" strokeWidth="2" />
  </svg>
}

// Artwork coordinates shared by links and their current. Phones use the second
// position on the same wire, inside the cropped view.
const cables = [
  { nodes: [[595, 271], [695, 272]], route: 'Q840 283 1116 270' },
  { nodes: [[730, 197], [770, 196]], route: 'Q920 199 1116 188' },
  { nodes: [[865, 340], [850, 340]], route: 'Q990 341 1116 333' },
  { nodes: [[1000, 235], [930, 239]], route: 'Q1058 232 1116 226' },
]

function cablePosition([[x, y], [phoneX, phoneY]]: number[][]) {
  return {
    '--x': (x / 1440) * 100 + '%',
    '--y': (y / 957) * 100 + '%',
    '--phone-x': (phoneX / 1440) * 100 + '%',
    '--phone-y': (phoneY / 957) * 100 + '%',
  } as CSSProperties
}

function Cables() {
  return <div className="cables">
    <svg viewBox="0 0 1440 957" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 150 Q500 267 1000 235 Q1058 232 1116 226" />
    </svg>
    {clubs.map((club, index) => {
      const { nodes, route } = cables[index]
      return <Fragment key={club.id}>
        <a className="connection" href={'#' + club.id} aria-label={club.name} style={cablePosition(nodes)}>
          <span aria-hidden="true">{club.short}</span>
        </a>
        <svg viewBox="0 0 1440 957" preserveAspectRatio="none" aria-hidden="true">
          {nodes.map(([x, y], i) =>
            <path key={i} className={i ? 'phone' : 'wide'} d={`M${x} ${y} ${route}`} pathLength="100" />
          )}
        </svg>
      </Fragment>
    })}
  </div>
}

function Header() {
  return <header id="top">
    <a className="skip" href="#main">Skip to content</a>
    <div className="campus">
      <div className="stage">
        {layers.map(([name, image]) =>
          <img key={name} data-layer={name} src={image.src} alt="" width={image.width} height={image.height} />
        )}
        <Street />
        <div className="textile" />
        <Cables />
      </div>
      <div className="welcome">
        <p>IIIT GUWAHATI</p>
        <h1>technical board.</h1>
        <a href="#main" aria-label="Scroll to content"><span aria-hidden="true">↓</span></a>
      </div>
    </div>
  </header>
}

function Clubs() {
  return <section id="clubs">
    <Prompt command="cat clubs/*" />
    <h2>four clubs</h2>
    {clubs.map(club => <article key={club.id} id={club.id}>
      <pre aria-hidden="true">{club.art}</pre>
      <div>
        <h3>{club.name}</h3>
        <p>{club.description}</p>
        <div className="links">
          <a className="enter" href={clubPath(club.id)}><span className="node" aria-hidden="true" />enter {club.short}</a>
          {club.links.map(([label, url]) => <a key={url} href={url}>{label}</a>)}
        </div>
      </div>
    </article>)}
  </section>
}

function Entropy() {
  return <section id="entropy">
    <Prompt command="man entropy" />
    <div className="split">
      <h2>entropy<span aria-hidden="true">{'\nentr py\ne tr py\ne t  p\n  t  p\n     .'}</span></h2>
      <div>
        <p>{festival}</p>
        <p>It fills two to three days with competitions and workshops. Evenings belong to shows put on with the Cultural Board.</p>
        <ul>
          {['coding-contests', 'hackathons', 'robotics-challenges', 'esports', 'tech-quizzes', 'treasure-hunt', 'workshops'].map(activity =>
            <li key={activity}>--{activity}</li>
          )}
        </ul>
        <strong>next: To be announced</strong>
        <div className="links">
          <a href="https://x.com/entropy_iiitg">Entropy on X</a>
          <a href="https://in.linkedin.com/company/entropy-iiit-guwahati">Entropy on LinkedIn</a>
        </div>
      </div>
    </div>
  </section>
}

function GymkhanaPoles() {
  // The first and last masts match the directory's 7.5% side padding.
  const firstMast = 75
  return <svg className="poles" viewBox="0 0 1000 568" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <g id="gymkhana-mast">
        <path d="M0 0 V568" strokeWidth="5" vectorEffect="non-scaling-stroke" />
        <path d="M-16 29 H16 M-12 68 H12" strokeWidth="3" vectorEffect="non-scaling-stroke" />
      </g>
    </defs>
    {[
      { className: 'desktop-masts', columns: 4 },
      { className: 'mobile-masts', columns: 2 },
    ].map(({ className, columns }) => {
      const spacing = (1000 - 2 * firstMast) / columns
      const masts = Array.from({ length: columns + 1 }, (_, index) => firstMast + index * spacing)
      return <g key={className} className={className}>
        {/* Start and end at offscreen masts so the wires reach both edges. */}
        {[[29, 54], [29, 76], [68, 72]].map(([height, dip]) =>
          <path key={dip} d={`M${firstMast - spacing} ${height} ${`q${spacing / 2} ${dip} ${spacing} 0 `.repeat(columns + 2)}`}
            vectorEffect="non-scaling-stroke" />
        )}
        {masts.map(x => <use key={x} href="#gymkhana-mast" x={x} />)}
      </g>
    })}
  </svg>
}

function Gymkhana() {
  return <section id="gymkhana">
    <Prompt command="tree ~/gymkhana" />
    <h2>19 clubs, one wire</h2>
    <p>The Technical Board is one of four boards under the Students’ Gymkhana Council.</p>
    <div className="directory">
      <GymkhanaPoles />
      {Object.entries(boards).map(([name, members]) => <div key={name}>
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

function Contact() {
  return <footer id="contact">
    <Prompt command="who" />
    <div className="split">
      <div>
        <h2>connect</h2>
        <p>Want to join a club, propose a workshop or sponsor Entropy? Write to the gymkhana and ask for the Technical Board.</p>
        <a href={'mailto:' + email}>{email}</a>
        <a className="institute-link" href="https://www.iiitg.ac.in/">iiitg.ac.in</a>
      </div>
      <dl>
        {['Faculty coordinator', 'General secretary', 'Programming Club', 'Mavericks', 'Technocrats', 'GDG on Campus'].map(role =>
          <div key={role}><dt>{role}</dt><dd>To be announced</dd></div>
        )}
      </dl>
    </div>
    <address>IIIT Guwahati, Bongora<br />Guwahati 781015, Assam</address>
  </footer>
}

export default function Home() {
  return <>
    <HomepageMotion />
    <SignalHandoff />
    <Header />
    <main id="main">
      <div className="intro split">
        <div>
          <h2>on the wire</h2>
          <p>Four student clubs and one annual tech fest at IIIT Guwahati. Come to write code, train models, build robots or ship something with friends.</p>
        </div>
        <Terminal />
      </div>
      <Clubs />
      <Entropy />
      <Gymkhana />
    </main>
    <Contact />
  </>
}
