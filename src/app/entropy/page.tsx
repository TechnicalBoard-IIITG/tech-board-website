import type { Metadata, Viewport } from 'next'
import { BoardPage, Prompt } from '../../board/BoardPage'
import { Decay, Faders, Word } from '../../board/Decay'
import { orPending, writeTo } from '../../content'
import { getContent } from '../../content/store'

export async function generateMetadata(): Promise<Metadata> {
  const { entropy } = await getContent()
  return { title: 'Entropy, IIIT Guwahati', description: entropy.about }
}
export const viewport: Viewport = { themeColor: '#e6e2e8' }

export default async function Entropy() {
  const { entropy, pages: { entropy: words } } = await getContent()
  return <BoardPage id="entropy">
    <Decay>
      <Word about={entropy.about} />
      <section id="activities" className="panel guided">
        <Prompt>man entropy</Prompt>
        <h2 className="rise">{words.activitiesTitle}</h2>
        <p className="lead">{words.activities}</p>
        <Faders activities={entropy.activities} />
      </section>
    </Decay>
    <section id="hours" className="panel" aria-label="Day and night">
      <div><h2 className="rise">{words.dayTitle}</h2><p>{entropy.day}</p></div>
      <div><h2 className="rise">{words.nightTitle}</h2><p>{entropy.night}</p></div>
    </section>
    <section id="next" className="panel guided">
      <Prompt>entropy --next</Prompt>
      <h2 className="dates rise">{orPending(entropy.next).toLowerCase()}</h2>
      <div className="columns">
        <div className="actions">{entropy.links.map(({ label, url }, i) => <a key={url} className={i ? 'button hollow' : 'button'} href={url}>{label}</a>)}</div>
        <div>
          <h3>{words.sponsorTitle}</h3>
          <p>{words.sponsor} <a href={writeTo('Sponsoring Entropy')}>Write to us</a></p>
          {entropy.sponsors.length > 0 && <ul className="sponsors">{entropy.sponsors.map(({ label, url }) => <li key={url}><a href={url}>{label}</a></li>)}</ul>}
        </div>
      </div>
    </section>
  </BoardPage>
}
