import type { ReactNode } from 'react'
import { isWeb } from '../content/fields'

// Draws an article's plain text and its few marks. Everything becomes a React
// node, so HTML in the text shows as text. The lengths keep a hostile line cheap.
const marks = /(`[^`]{1,300}`|\*\*[^*]{1,300}\*\*|\[[^\]]{1,200}\]\([^\s)]{1,300}\))/

function inline(text: string): ReactNode[] {
  return text.split(marks).map((part, i) => {
    if (i % 2 === 0) return part
    if (part[0] === '`') return <code key={i}>{part.slice(1, -1)}</code>
    if (part[0] === '*') return <strong key={i}>{part.slice(2, -2)}</strong>
    const [label, url] = part.slice(1, -1).split('](')
    return isWeb(url) ? <a key={i} href={url} rel="nofollow ugc noopener">{label}</a> : part
  })
}

const kind = (line: string) => /^```/.test(line) ? 'code' : /^#{1,3} /.test(line) ? 'heading' : /^[-*] /.test(line) ? 'bullets' : /^\d{1,3}\. /.test(line) ? 'numbers' : line.trim() ? 'text' : ''

export function Article({ text }: { text: string }) {
  const lines = text.split(/\r?\n/)
  const blocks: ReactNode[] = []
  for (let i = 0; i < lines.length;) {
    const type = kind(lines[i])
    const start = i++
    if (type === 'code') {
      while (i < lines.length && kind(lines[i]) !== 'code') i++
      blocks.push(<pre key={start} tabIndex={0}><code>{lines.slice(start + 1, i++).join('\n')}</code></pre>)
    } else if (type === 'heading') {
      const words = inline(lines[start].replace(/^#+ /, ''))
      blocks.push(lines[start].startsWith('###') ? <h3 key={start}>{words}</h3> : <h2 key={start}>{words}</h2>)
    } else if (type) {
      while (i < lines.length && kind(lines[i]) === type) i++
      const part = lines.slice(start, i)
      if (type === 'text') blocks.push(<p key={start}>{inline(part.join(' '))}</p>)
      else {
        const items = part.map((line, j) => <li key={j}>{inline(line.replace(/^\S+ /, ''))}</li>)
        blocks.push(type === 'bullets' ? <ul key={start}>{items}</ul> : <ol key={start}>{items}</ol>)
      }
    }
  }
  return <>{blocks}</>
}
