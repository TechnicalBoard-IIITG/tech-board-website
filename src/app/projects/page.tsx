import type { Metadata, Viewport } from 'next'
import { BoardPage, Prompt } from '../../board/BoardPage'
import { Building } from '../../board/Building'
import { clubPath, mailto, type ClubId } from '../../content'
import { getContent } from '../../content/store'

export const metadata: Metadata = {
  title: 'Projects, IIIT Guwahati Technical Board',
  description: 'Software, robots, models and hackathon builds made by students at IIIT Guwahati.',
}
export const viewport: Viewport = { themeColor: '#e6e2e8' }

const floors: { id: ClubId, club: string, about: string, ideas: string[] }[] = [
  { id: 'programming', club: 'Programming', about: 'Software, tools and anything with a pull request.', ideas: ['a website people use', 'a tool that saved an hour', 'the one with 400 commits'] },
  { id: 'technocrats', club: 'Technocrats', about: 'Robots, boards and things that blink.', ideas: ['something that moves', 'something that senses', 'something on a chain'] },
  { id: 'mavericks', club: 'Mavericks', about: 'Models, datasets and a few surprising graphs.', ideas: ['a model that works', 'a model that nearly works', 'a dataset you collected'] },
  { id: 'gdg', club: 'GDG on Campus', about: 'Hackathon builds, rescued from the folder they were left in.', ideas: ['a hackathon winner', 'a hackathon survivor', 'an open source fix'] },
]

export default async function Projects() {
  const { projects, contact: { email } } = await getContent()
  return <BoardPage id="projects">
    <Building floors={floors.map(({ id, ...floor }) => ({ ...floor, href: clubPath(id), projects: projects.filter(({ club }) => club === floor.club) }))}>
      <section id="join" className="panel guided">
        <Prompt>cd /basement</Prompt>
        <div className="columns">
          <div>
            <h2>one room is still dark</h2>
            <p>It’s yours. Finish something, then send a photo, a link and two honest sentences. Projects that only nearly work are welcome too.</p>
            <a className="button" href={mailto(email, 'A project for the Technical Board page')}>send in a project</a>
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
