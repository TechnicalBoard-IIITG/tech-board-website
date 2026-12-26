import { useLayoutEffect } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-600.css'
import '@fontsource/workbench/latin-400.css'
import { boards, clubs, email, events, festival } from './content'
import { Terminal } from './Terminal'
import { homepageMotion } from './homepageMotion'
import './site.css'

function Prompt({ command }: { command: string }) {
  return <div className="label" aria-hidden="true"><span className="prompt">~ $</span> {command}</div>
}

function Header() {
  return <header id="top">
    <a className="skip" href="#main">Skip to content</a>
    <nav aria-label="Main">
      <a href="#top">techboard@iiitg</a>
      {['clubs', 'entropy', 'log', 'gymkhana', 'contact'].map(section =>
        <a key={section} href={'#' + section}>{section}</a>
      )}
    </nav>
    <img src={import.meta.env.BASE_URL + 'skyline.png'} alt="" width="1440" height="756" />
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

function EventLog() {
  return <section id="log">
    <Prompt command="git log --events" />
    <h2>what’s been happening</h2>
    <ul>
      <li><span>next</span>To be announced</li>
      {events.map(([date, title, club]) => <li key={title}>
        <span>{date}</span>{title}<span>{club}</span>
      </li>)}
    </ul>
  </section>
}

function Gymkhana() {
  return <section id="gymkhana">
    <Prompt command="tree ~/gymkhana" />
    <h2>19 clubs, one wire</h2>
    <p>The Technical Board is one of four boards under the Students’ Gymkhana Council.</p>
    <div className="directory">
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

function App() {
  useLayoutEffect(homepageMotion, [])

  return <>
    <Header />
    <main id="main">
      <div className="intro split">
        <div>
          <h1>technical<br />board</h1>
          <p>Four student clubs and one annual tech fest at IIIT Guwahati. Come to write code, train models, build robots or ship something with friends.</p>
        </div>
        <Terminal />
      </div>
      <Clubs />
      <Entropy />
      <EventLog />
      <Gymkhana />
    </main>
    <Contact />
  </>
}

createRoot(document.getElementById('root')!).render(<App />)
