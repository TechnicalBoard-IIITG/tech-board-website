import type { Metadata, Viewport } from 'next'
import { BoardPage, Prompt } from '../../board/BoardPage'
import { Machine } from '../../board/Machine'
import { groupArt } from '../../board/ClubArt'
import { PartShapes } from '../../clubs/ModelKit'
import { clubPath, clubList, mailto } from '../../content'
import { getContent } from '../../content/store'

export const metadata: Metadata = {
  title: 'Resources, IIIT Guwahati Technical Board',
  description: 'Good places to learn programming, robotics, machine learning and web development, picked for each technical club.',
}
export const viewport: Viewport = { themeColor: '#e6e2e8' }

export default async function Resources() {
  const content = await getContent()
  const { resources, contact: { email } } = content
  return <BoardPage id="resources">
    <PartShapes />
    <Machine resources={resources} art={groupArt} clubs={Object.fromEntries(clubList(content).map(({ id, short }) => [id, { name: short, path: clubPath(id) }]))} />
    <section id="join" className="panel guided light">
      <Prompt>restock</Prompt>
      <div className="columns">
        <div>
          <h2>feed the machine</h2>
          <p>Found something better? Tell us what it is, who it’s for and why it worked for you. If a club likes it, it gets a slot.</p>
        </div>
        <a className="button" href={mailto(email, 'A resource for the Technical Board page')}>send a resource</a>
      </div>
      <p>These sites belong to other people. Prices and terms can change.</p>
    </section>
  </BoardPage>
}
