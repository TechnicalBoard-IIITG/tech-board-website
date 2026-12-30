import type { Metadata, Viewport } from 'next'
import { BoardPage, Prompt } from '../../board/BoardPage'
import { Machine } from '../../board/Machine'
import { groupArt } from '../../board/ClubArt'
import { clubPath, clubList, writeTo } from '../../content'
import { getContent } from '../../content/store'

export async function generateMetadata(): Promise<Metadata> {
  const { pages } = await getContent()
  return { title: 'Resources, IIIT Guwahati Technical Board', description: pages.resources.description }
}
export const viewport: Viewport = { themeColor: '#e6e2e8' }

export default async function Resources() {
  const content = await getContent()
  const { resources, pages: { resources: words } } = content
  return <BoardPage id="resources">
    <Machine words={words} resources={resources} art={groupArt} clubs={Object.fromEntries(clubList(content).map(({ id, short }) => [id, { name: short, path: clubPath(id) }]))} />
    <section id="join" className="panel guided light">
      <Prompt>restock</Prompt>
      <div className="columns">
        <div>
          <h2>{words.joinTitle}</h2>
          <p>{words.join}</p>
        </div>
        <a className="button" href={writeTo('A resource')}>send a resource</a>
      </div>
      <p>{words.smallPrint}</p>
    </section>
  </BoardPage>
}
