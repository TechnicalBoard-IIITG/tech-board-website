import type { Metadata, Viewport } from 'next'
import { BoardPage, Prompt } from '../../board/BoardPage'
import { Building } from '../../board/Building'
import { clubPath, writeTo, type ClubId } from '../../content'
import { getContent } from '../../content/store'

export async function generateMetadata(): Promise<Metadata> {
  const { pages } = await getContent()
  return { title: 'Projects, IIIT Guwahati Technical Board', description: pages.projects.description }
}
export const viewport: Viewport = { themeColor: '#e6e2e8' }

// Top floor first.
const floors: { id: ClubId, club: string }[] = [
  { id: 'programming', club: 'Programming' },
  { id: 'technocrats', club: 'Technocrats' },
  { id: 'mavericks', club: 'Mavericks' },
  { id: 'gdg', club: 'GDG on Campus' },
]

export default async function Projects() {
  const { projects, pages: { projects: words } } = await getContent()
  return <BoardPage id="projects">
    <Building title={words.title} about={words.about} floors={floors.map(({ id, club }) => ({ club, ...words.floors[id], href: clubPath(id), projects: projects.filter(project => project.club === club) }))}>
      <section id="join" className="panel guided">
        <Prompt>cd /basement</Prompt>
        <div className="columns">
          <div>
            <h2>{words.joinTitle}</h2>
            <p>{words.join}</p>
            <a className="button" href={writeTo('A project')}>send in a project</a>
          </div>
          <svg className="door" viewBox="0 0 420 300" role="img" aria-label="A door standing open on a lit room">
            <path d="M130 0h160v272H130z" fill="#f0899a" />
            {/* Open here, so it stays open without motion. clubMotion.ts starts it closed. */}
            <polygon className="leaf" points="133,3 178,30 178,244 133,270" fill="#0b0910" stroke="#453c55" strokeWidth="2" />
            <ellipse className="knob" cx="170" cy="142" rx="2.5" ry="5" fill="#8f7f9f" />
            <path d="M130 275V0H290V275" fill="none" stroke="#453c55" strokeWidth="6" /><path d="M0 275H420" stroke="#453c55" strokeWidth="3" />
            <g className="glow"><path d="M136 270h148v5H136z" fill="#f0899a" /><path d="M136 276h148l54 24H82z" fill="#f0899a" opacity=".22" /></g>
            <path className="feet" d="M186 269h16v7h-16zM214 269h16v7h-16z" fill="#0b0910" />
          </svg>
        </div>
      </section>
    </Building>
  </BoardPage>
}
