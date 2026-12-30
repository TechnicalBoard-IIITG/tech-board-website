import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { Article } from '../../../board/Article'
import { BoardPage } from '../../../board/BoardPage'
import { boardPath } from '../../../content'
import { canStore } from '../../../content/store'
import { publishedWriteup } from '../../../content/writeups'

export const dynamic = 'force-dynamic'
export const viewport: Viewport = { themeColor: '#e6e2e8' }

type Props = { params: Promise<{ id: string }> }
const find = cache(async (id: string) => canStore() ? publishedWriteup(id) : null)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const writeup = await find((await params).id)
  return writeup ? { title: `${writeup.title}, IIIT Guwahati Technical Board`, description: writeup.summary } : { title: 'Not found' }
}

export default async function Page({ params }: Props) {
  const writeup = await find((await params).id)
  // Links are read where they were published.
  if (!writeup?.body) notFound()
  const { title, author, topic, summary, body, publishedAt } = writeup
  return <BoardPage id="writeups">
    <div className="article">
      <article className="sheet">
        <p className="topic">{topic}</p>
        <h1>{title}</h1>
        <p>{summary}</p>
        <p>{author}, {new Date(publishedAt).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'long' })}</p>
        <div className="words"><Article text={body} /></div>
      </article>
    </div>
    <section id="join" className="panel guided">
      <h2>keep reading</h2>
      <div className="actions"><a className="button" href={boardPath('writeups')}>all write-ups</a><a className="button hollow" href={boardPath('writeups') + '#join'}>write your own</a></div>
    </section>
  </BoardPage>
}
