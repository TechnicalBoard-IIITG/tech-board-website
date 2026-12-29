'use client'

import { useEffect, useRef, useState } from 'react'
import { judge, type Line } from './verdict'
import { onceVisible, prefersStill } from './still'

const example = '2*k-1'

export function Judge() {
  const [formula, setFormula] = useState('')
  const [lines, setLines] = useState<(Line & { head?: boolean })[]>(() => judge(example))
  const [busy, setBusy] = useState(false)
  const timer = useRef(0)
  const touched = useRef(false)
  const log = useRef<HTMLDivElement>(null)

  function print(source: string) {
    const all = judge(source)
    clearInterval(timer.current)
    if (prefersStill()) {
      setLines(all)
      setBusy(false)
      return
    }
    let row = 0
    let column = 0
    setLines([])
    setBusy(true)
    timer.current = window.setInterval(() => {
      column += 3
      const shown: typeof lines = all.slice(0, row)
      if (column >= all[row].text.length) {
        shown.push(all[row])
        row++
        column = 0
      } else shown.push({ ...all[row], text: all[row].text.slice(0, column), head: true })
      const done = row >= all.length
      if (done) clearInterval(timer.current)
      setLines(shown)
      setBusy(!done)
    }, 28)
  }

  function submit(source: string) {
    const text = source.trim().slice(0, 60)
    if (!text) return
    touched.current = true
    setFormula(text)
    print(text)
  }

  // The worked example prints itself the first time the judge scrolls into view.
  useEffect(() => {
    let stop = () => {}
    // Wait for the page to finish feeding out of the printer.
    const fed = setTimeout(() => {
      stop = onceVisible(log.current!, () => { if (!touched.current && !prefersStill()) print(example) })
    }, 2000)
    return () => {
      clearTimeout(fed)
      stop()
      clearInterval(timer.current)
    }
  }, [])

  return <div className="judge">
    <form onSubmit={event => { event.preventDefault(); submit(formula) }}>
      <label htmlFor="formula">creases(k) =</label>
      <input id="formula" value={formula} onChange={event => setFormula(event.target.value)} placeholder="formula" maxLength={60} autoComplete="off" autoCapitalize="none" spellCheck={false} />
      <button type="submit">Submit</button>
    </form>
    <div className="tries"><span>Or try</span>
      {['k', 'k^2', example].map(attempt => <button key={attempt} type="button" onClick={() => submit(attempt)}>{attempt}</button>)}
    </div>
    <div role="log" aria-label="Judge output" aria-busy={busy} ref={log}>
      {lines.map((line, i) => <div key={i} className={[line.tone, line.bold && 'strong'].filter(Boolean).join(' ')}>
        {line.text}{line.head && <span className="head" aria-hidden="true" />}
      </div>)}
    </div>
  </div>
}
