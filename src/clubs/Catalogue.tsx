'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import { host, type Resource } from '../content'
import { drawers, kinds } from '../content/fields'

// Color, card prefix, the club that opens this drawer by link, and extra search words.
const labels: Record<string, { color: string, code: string, club?: string, words: string }> = {
  'Programming': { color: '#bfe3b4', code: 'PC', club: 'programming', words: 'code coding contests algorithms icpc' },
  'Technocrats': { color: '#ffb28f', code: 'TC', club: 'technocrats', words: 'robots robotics iot electronics hardware blockchain' },
  'Mavericks': { color: '#9fd3d3', code: 'MV', club: 'mavericks', words: 'ml ai machine learning data' },
  'GDG on Campus': { color: '#a9d0ff', code: 'GD', club: 'gdg', words: 'web git github tools cloud' },
  'Made here': { color: '#f3b9c6', code: 'TB', words: 'board slides recordings' },
}
const color = (drawer: string) => ({ '--tab': labels[drawer].color }) as CSSProperties
const count = (n: number) => n + (n === 1 ? ' card' : ' cards')

export function Catalogue({ cards }: { cards: Resource[] }) {
  const [drawer, setDrawer] = useState<string>(drawers[0])
  const [kind, setKind] = useState('')
  const [query, setQuery] = useState('')

  // Each club's page links straight to its own drawer.
  useEffect(() => {
    const club = location.hash.slice(1)
    const linked = drawers.find(name => club && labels[name].club === club)
    if (!linked) return
    setDrawer(linked)
    document.getElementById('catalogue')!.scrollIntoView()
  }, [])

  const numbered = drawers.flatMap(name => cards.filter(card => card.drawer === name)
    .map((card, i) => ({ ...card, number: `${labels[name].code} ${String(i + 1).padStart(2, '0')}` })))
  const terms = query.toLowerCase().split(/[\s,]+/).filter(Boolean)
  const found = numbered.filter(card => {
    if (kind && card.kind !== kind) return false
    if (!terms.length) return card.drawer === drawer
    const text = [card.title, card.about, card.drawer, card.kind, card.url && host(card.url), labels[card.drawer].words].join(' ').toLowerCase()
    return terms.every(term => text.includes(term))
  })

  return <>
    <div className="cabinet">
      <form role="search" onSubmit={event => event.preventDefault()}>
        <label htmlFor="q">Search every drawer</label>
        <div className="grep">
          <span aria-hidden="true">$ grep</span>
          <input id="q" value={query} onChange={event => setQuery(event.target.value)} maxLength={40} placeholder="git, robots" autoComplete="off" spellCheck={false} />
        </div>
      </form>
      <div className="drawers" role="group" aria-label="Drawers">
        {drawers.map(name => <button key={name} type="button" style={color(name)} aria-pressed={!terms.length && name === drawer}
          onClick={() => { setDrawer(name); setQuery('') }}>
          <span><strong>{name}</strong><span>{count(cards.filter(card => card.drawer === name).length)}</span></span>
          <span className="pull" aria-hidden="true" />
        </button>)}
      </div>
    </div>

    <div className="tray">
      <div className="bar">
        <div role="status">
          <h2>{terms.length ? `Results for “${query.trim()}”` : drawer}</h2>
          <p>{count(found.length)} {terms.length ? 'from every drawer' : 'in this drawer'}{kind && ', ' + kind.toLowerCase()}</p>
        </div>
        <div className="kinds" role="group" aria-label="Kind of resource">
          {['', ...kinds].map(name => <button key={name} type="button" aria-pressed={name === kind} onClick={() => setKind(name)}>{name || 'All'}</button>)}
        </div>
      </div>
      <div className="cards">
        {found.map((card, i) => <article key={card.number + card.title} style={{ ...color(card.drawer), '--deal': Math.min(i, 9) } as CSSProperties}>
          <div className="tab"><span>{card.number}</span><span>{card.kind}</span></div>
          <h3>{card.title}</h3>
          <p>{card.about}</p>
          {card.url ? <a href={card.url} aria-label={`${card.title}, ${host(card.url)}`}>{host(card.url)}</a> : <span className="soon">Link coming soon</span>}
        </article>)}
      </div>
      {!found.length && <p className="none">Nothing filed under that yet. Try a shorter word, or send us a card for it.</p>}
    </div>
    <div className="base" aria-hidden="true" />
  </>
}
