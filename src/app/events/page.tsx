import type { Metadata, Viewport } from 'next'
import { BoardPage, Prompt } from '../../board/BoardPage'
import { Register } from '../../board/Register'
import { Television } from '../../board/Television'
import { isPast, months, newestFirst, writeTo } from '../../content'
import { openEvents } from '../../content/registrations'
import { getContent } from '../../content/store'
import { hasGoogle, student } from '../../student'

export async function generateMetadata(): Promise<Metadata> {
  const { pages } = await getContent()
  return { title: 'Events, IIIT Guwahati Technical Board', description: pages.events.description }
}
export const viewport: Viewport = { themeColor: '#e6e2e8' }

export default async function Events() {
  const { events, pages: { events: words } } = await getContent()
  const open = await openEvents(events)
  const person = open.length ? await student() : null
  const past = newestFirst(events.filter(event => isPast(event)))
  const upcoming = newestFirst(events.filter(event => event.year && !isPast(event))).at(-1)
  const opening = upcoming ?? past[0]
  return <BoardPage id="events">
    <Television title={words.title} about={words.about} events={events} first={opening ? months.findIndex(month => month === opening.month) : new Date().getMonth()} register={open.length > 0}>
    <section id="log" className="guided">
      <Prompt>git log --events</Prompt>
      <h2 className="rise">{words.logTitle}</h2>
      <ol data-stagger="24">{past.map(({ title, host, month, year }, i) =>
        <li key={i}><span>{month.slice(0, 3)} {year}</span><strong>{title}</strong><span>{host}</span></li>)}
      </ol>
      {!past.length && <p>Nothing recorded yet.</p>}
    </section>
    </Television>
    {open.length > 0 && <section id="register" className="panel guided">
      <Prompt>signup --now</Prompt>
      <h2>{words.registerTitle}</h2>
      <Register events={open} ready={hasGoogle()} person={person && { name: person.name, email: person.email }} />
      <p className="lead">You need an IIITG Google account. Only the Technical Board sees your name and email, to run the event. To give up your place, <a href={writeTo('My event registration')}>write to us</a>.</p>
    </section>}
    <section id="join" className="panel guided light">
      <Prompt>broadcast --new</Prompt>
      <div className="columns">
        <div>
          <h2>{words.joinTitle}</h2>
          <p>{words.join}</p>
        </div>
        <a className="button" href={writeTo('An event')}>send an event</a>
      </div>
    </section>
  </BoardPage>
}
