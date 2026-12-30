import type { CSSProperties } from 'react'
import type { Metadata, Viewport } from 'next'
import { BoardPage, Prompt } from '../../board/BoardPage'
import { SendForm } from '../../board/SendForm'
import { boardPath, host, topics } from '../../content'
import { canStore, getContent } from '../../content/store'
import { publishedWriteups } from '../../content/writeups'

export async function generateMetadata(): Promise<Metadata> {
  const { pages } = await getContent()
  return { title: 'Write-ups, IIIT Guwahati Technical Board', description: pages.writeups.description }
}
export const viewport: Viewport = { themeColor: '#e6e2e8' }

// Fixed to India, so the server's own place in the world cannot change a date.
const day = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'long' })

export default async function Writeups() {
  const { pages: { writeups: words } } = await getContent()
  const writeups = await publishedWriteups()
  return <BoardPage id="writeups">
    <section className="hero" aria-label="Write-ups">
      <div className="stage">
        <div className="pitch">
          <h1>{words.title}</h1>
          <p>{words.about}</p>
          <a className="button" href="#join">hang one up</a>
        </div>
        <svg className="drying" viewBox="0 0 760 470" aria-hidden="true">
          <path d="M-1500 -70Q-700 -38 -20 44Q380 92 790 34Q1500 -66 2300 -90" stroke="#17131f" strokeWidth="2.4" />
          <g style={{ '--sway': 0 } as CSSProperties}>
            <path d="M34 62H226V330H34z" fill="#f4f1f5" /><path d="M124 46h12v34h-12z" fill="#7d1029" />
            <path d="M58 110H168M58 138H202M58 156H196M58 174H202M58 192H150M58 286H202M58 304H176" stroke="#17131f" strokeWidth="5" />
            <path d="M58 262q18-50 36-20t36-14 36 14 36-26" stroke="#7d1029" strokeWidth="5" />
          </g>
          <g style={{ '--sway': 1 } as CSSProperties}>
            <path d="M278 76H490V400H278z" fill="#17131f" /><path d="M378 58h12v34h-12z" fill="#7d1029" />
            <path d="M304 128h50M320 156h110M336 184h92M336 212h52M320 240h70M304 268h24" stroke="#d3dce8" strokeWidth="6" />
            <path d="M366 128h70M404 212h54" stroke="#f0899a" strokeWidth="6" /><path d="M304 344h14v24h-14z" fill="#f0899a" />
          </g>
          <g style={{ '--sway': 2 } as CSSProperties}>
            <path d="M540 62H726V300H540z" fill="#f4f1f5" /><path d="M626 46h12v34h-12z" fill="#7d1029" />
            <path d="M564 110H690M564 224H702M564 242H690M564 260H654" stroke="#17131f" strokeWidth="5" />
            <path d="M564 134h54v58h-54zM648 134h54v58h-54zM618 163h30" stroke="#17131f" strokeWidth="4" />
          </g>
        </svg>
      </div>
    </section>
    <section id="sheets" className="panel light" aria-label="Published write-ups">
      <div><Prompt>ls -t write-ups/</Prompt><h2 className="rise">{words.listTitle}</h2></div>
      <ul className="sheets" role="list">
        {writeups.map(({ id, title, author, topic, summary, url, publishedAt }, i) => <li key={id}>
          <article className="sheet" style={{ '--sway': i % 3 } as CSSProperties}>
            <p className="topic">{topic}</p>
            <h3><a {...url ? { href: url, rel: 'nofollow ugc noopener' } : { href: `${boardPath('writeups')}/${id}` }}>{title}</a></h3>
            <p>{summary}</p>
            <p>{author}, {day(publishedAt)}{url && <><br />read it on {host(url)}</>}</p>
          </article>
        </li>)}
        {!writeups.length && <li><div className="sheet" style={{ '--sway': 0 } as CSSProperties}>
          <h3>{words.emptyTitle}</h3>
          <p>{words.empty}</p>
        </div></li>}
      </ul>
    </section>
    <section id="join" className="panel guided">
      <Prompt>vim my-write-up.md</Prompt>
      <h2>{words.joinTitle}</h2>
      <p className="lead">{words.join}</p>
      <SendForm path="/api/writeups" open={canStore()} button="send it to the editors"
        note="Your name goes on the write-up. Your email is kept only so an editor can reach you, and never shown on the site. Ask us and we’ll take down the write-up and delete what we keep.">
        <div className="pages">
          <label>Title <input name="title" maxLength={120} required /></label>
          <label>Topic <select name="topic">{topics.map(topic => <option key={topic}>{topic}</option>)}</select></label>
          <label>Your name <input name="author" autoComplete="name" maxLength={100} required /></label>
          <label>Your email <input name="email" type="email" autoComplete="email" maxLength={100} required /></label>
          <label className="wide">In a sentence or two, what is it about? <textarea name="summary" rows={2} maxLength={240} required /></label>
          <label className="wide">Link, if it’s already published <input name="url" type="url" maxLength={300} placeholder="https://" /></label>
          <label className="wide">Or write it here <textarea name="body" rows={12} maxLength={20000} aria-describedby="marks" /></label>
        </div>
        <details className="tips" id="marks">
          <summary>How to add headings, code and links</summary>
          <p>Leave an empty line between paragraphs. Start a line with ## for a heading, - for a list, or 1. for numbered steps. Put `code` between backticks, longer code between two lines of ```, and **strong words** between stars. Write a link as [its words](https://example.com).</p>
        </details>
      </SendForm>
    </section>
  </BoardPage>
}
