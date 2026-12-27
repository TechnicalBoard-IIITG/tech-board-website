import type { Metadata, Viewport } from 'next'
import { BoardPage, Prompt } from '../../board/BoardPage'
import { Television } from '../../board/Television'
import { isPast, mailto, months, newestFirst } from '../../content'
import { getContent } from '../../content/store'

export const metadata: Metadata = {
  title: 'Events, IIIT Guwahati Technical Board',
  description: 'Contests, workshops and talks from the four technical clubs of IIIT Guwahati, month by month.',
}
export const viewport: Viewport = { themeColor: '#e6e2e8' }

export default async function Events() {
  const { events, contact: { email } } = await getContent()
  const past = newestFirst(events.filter(event => isPast(event)))
  const upcoming = newestFirst(events.filter(event => event.year && !isPast(event))).at(-1)
  const opening = upcoming ?? past[0]
  return <BoardPage id="events">
    <Television events={events} first={opening ? months.findIndex(month => month === opening.month) : new Date().getMonth()}>
    <section id="log" className="guided">
      <Prompt>git log --events</Prompt>
      <h2 className="rise">past transmissions</h2>
      <ol data-stagger="24">{past.map(({ title, host, month, year }, i) =>
        <li key={i}><span>{month.slice(0, 3)} {year}</span><strong>{title}</strong><span>{host}</span></li>)}
      </ol>
      {!past.length && <p>Nothing recorded yet.</p>}
    </section>
    </Television>
    <section id="join" className="panel guided light">
      <Prompt>broadcast --new</Prompt>
      <div className="columns">
        <div>
          <h2>fill the silence</h2>
          <p>Running a workshop, contest or talk? Send the name, the club and the date, and we’ll give it a channel.</p>
        </div>
        <a className="button" href={mailto(email, 'An event for the Technical Board page')}>send an event</a>
      </div>
    </section>
  </BoardPage>
}
