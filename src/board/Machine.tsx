'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { host, type Resource } from '../content'
import { drawers, kinds } from '../content/fields'
import { Prompt } from './Prompt'
import { Weave } from './weave'

const shapes: Record<string, string> = {
  'Start here': 'M9 4h26l4 6v44l-4 6H9l-4-6V10z',
  'Go further': 'M17 0h10v15q10 5 10 16v29H7V31q0-11 10-16z',
  'Look it up': 'M4 8h36v52H4z',
}
const packs = [['A can', 'Start here'], ['A bottle', 'Go further'], ['A box', 'Look it up']]
// Shelf letter, the anchor its club links to, and extra search words.
const shelves: Record<string, { code: string, id: string, words: string }> = {
  'Programming': { code: 'A', id: 'programming', words: 'code coding contests algorithms icpc' },
  'Technocrats': { code: 'B', id: 'technocrats', words: 'robots robotics iot electronics hardware blockchain' },
  'Mavericks': { code: 'C', id: 'mavericks', words: 'ml ai machine learning data' },
  'GDG on Campus': { code: 'D', id: 'gdg', words: 'web git github tools cloud' },
  'Made here': { code: 'E', id: 'made-here', words: 'board slides recordings' },
}

export function Machine({ resources, art, clubs }: {
  resources: Resource[], art: Record<string, ReactNode>, clubs: Record<string, { name: string, path: string }>
}) {
  const stock = drawers.flatMap(drawer => resources.filter(item => item.drawer === drawer)
    .map((item, i) => ({ ...item, number: shelves[drawer].code + (i + 1) })))
  const [taken, setTaken] = useState(() => Math.max(0, stock.findIndex(({ title }) => title === 'Learn Git Branching')))
  const [drop, setDrop] = useState(0)
  const [kind, setKind] = useState('')
  const [query, setQuery] = useState('')
  const item = stock[taken]

  function vend(index: number) {
    setTaken(index)
    setDrop(count => count + 1)
  }
  function surprise() {
    const others = stock.flatMap(({ url }, i) => url && i !== taken ? [i] : [])
    if (others.length) vend(others[Math.floor(Math.random() * others.length)])
  }
  // A link to a group drops the first thing on its shelf, and lifts any search
  // that was hiding the group.
  useEffect(() => {
    function open() {
      const id = location.hash.slice(1)
      const first = stock.findIndex(({ drawer }) => id && shelves[drawer].id === id)
      if (first < 0) return
      vend(first)
      setKind('')
      setQuery('')
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView())
    }
    open()
    window.addEventListener('hashchange', open)
    return () => window.removeEventListener('hashchange', open)
  }, [])

  const terms = query.toLowerCase().split(/[\s,]+/).filter(Boolean)
  const found = stock.filter(entry => {
    if (kind && entry.kind !== kind) return false
    const text = [entry.title, entry.about, entry.drawer, entry.kind, entry.url && host(entry.url), shelves[entry.drawer].words].join(' ').toLowerCase()
    return terms.every(term => text.includes(term))
  })

  return <>
    <section className="hero" aria-label="Vending machine">
      <div className="wires">
        <svg viewBox="0 0 1440 900" aria-hidden="true">
          <g transform="translate(26 0)"><path d="M-60 60Q240 130 560 96M-60 86Q240 160 560 116M560 96Q800 170 1000 190M560 116Q800 220 1000 214M560 96Q1000 150 1460 40" /></g>
          <path className="pulse" d="M-34 60Q266 130 586 96" pathLength="100" />
          <path className="post" d="M579 70h14l5 2000h-24zM526 92h120v8h-120zM540 113h92v6h-92z" />
        </svg>
      </div>
      <div className="stage">
        <div className="pitch">
          <h1>take what<br />you need</h1>
          <p>Good places to learn, picked for each club. Open all night. Press something and it drops.</p>
          <ul className="packs">{packs.map(([name, meaning]) => <li key={name}>
            <svg viewBox="0 0 44 60" aria-hidden="true"><path d={shapes[meaning]} /><path d="M10 28h24v13H10z" fill="#a9a1b6" /></svg>
            <span><strong>{name}</strong><br />{meaning.toLowerCase()}</span>
          </li>)}</ul>
          <button className="button" type="button" onClick={surprise}>surprise me</button>
        </div>
        <div className="machine">
          <div className="sign"><span>resources</span><span>free, always</span></div>
          <div className="inside">
            <div className="glass">
              {drawers.map(drawer => <div key={drawer} className="shelf" role="group" aria-label={drawer}>
                <p><a href={'#' + shelves[drawer].id}>{drawer}</a></p>
                <div>{stock.map((entry, i) => entry.drawer === drawer && <button key={entry.number} type="button" aria-pressed={i === taken}
                  aria-label={`${entry.number}, ${entry.title}, ${entry.kind.toLowerCase()}`} onClick={() => vend(i)}>
                  <svg viewBox="0 0 44 60" aria-hidden="true"><path className="pack" d={shapes[entry.kind]} /><path className="wrap" data-soon={!entry.url || undefined} d="M10 28h24v13H10z" /></svg>
                  <span>{entry.number}</span>
                </button>)}</div>
              </div>)}
            </div>
            <div className="hatch">
              <p>please take your item</p>
              <div role="status">
                {item && <div key={drop} className="item">
                  <p>{item.number}, {item.kind.toLowerCase()}</p>
                  <h2>{item.title}</h2>
                  <p>{item.about}</p>
                  {item.url ? <a href={item.url}>open {host(item.url)}</a> : <span>Link coming soon</span>}
                </div>}
              </div>
            </div>
          </div>
        </div>
      </div>
      <Weave seed={item ? item.number + item.title : 'empty'} label="A gamosa border that changes with everything you take" />
    </section>

    <section id="stock" className="panel guided">
      <Prompt>ls -R resources/</Prompt>
      <h2 className="rise">everything in stock</h2>
      <form role="search" onSubmit={event => event.preventDefault()}>
        <div className="grep"><label htmlFor="q">~ $ grep</label>
          <input id="q" value={query} onChange={event => setQuery(event.target.value)} maxLength={40} placeholder="git" autoComplete="off" autoCapitalize="none" spellCheck={false} /></div>
        <div className="actions" role="group" aria-label="Kind">
          {['', ...kinds].map(name => <button key={name} className="button hollow" type="button" aria-pressed={name === kind} onClick={() => setKind(name)}>{name ? name.toLowerCase() : 'all'}</button>)}
        </div>
        <p role="status">{found.length} {found.length === 1 ? 'item' : 'items'}</p>
      </form>
      <div className="aisles">
        {drawers.map(drawer => {
          const { id, code } = shelves[drawer]
          const items = found.filter(entry => entry.drawer === drawer)
          return <section key={drawer} id={id} className="aisle" aria-labelledby={id + '-name'}>
            <div className="goods">
              <h3 id={id + '-name'}><span aria-hidden="true">{code}</span> {drawer}</h3>
              {items.length > 0 ? <ul>{items.map(entry => <li key={entry.number}>
                <span>{entry.number}</span>
                <div>{entry.url ? <a href={entry.url}>{entry.title}</a> : <strong>{entry.title}</strong>}<p>{entry.about}{!entry.url && ' Link coming soon.'}</p></div>
              </li>)}</ul> : <p>Nothing here matches your search.</p>}
              {clubs[id] && <a className="back" href={clubs[id].path}>visit the {clubs[id].name} page</a>}
            </div>
            {items.length > 0 && <div className="art">{art[drawer]}</div>}
          </section>
        })}
      </div>
      {!found.length && <p className="none">Nothing by that name. The machine only hums. Try a shorter word.</p>}
    </section>
  </>
}
