'use client'

import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { languages, maxInput, maxSource, type Outcome } from '../compiler/languages'
import { base } from '../content'

const verdicts: Record<Outcome['status'], string> = {
  ok: 'FINISHED',
  compile: 'DID NOT COMPILE',
  runtime: 'STOPPED WITH AN ERROR',
  time: 'OUT OF TIME',
  memory: 'OUT OF MEMORY',
  output: 'TOO MUCH OUTPUT, CUT HERE',
}

type Printed = { head: string, good?: boolean, stdout?: string, stderr?: string }

// `server` says whether this build has the API at all. GitHub Pages does not.
export function Compiler({ server }: { server: boolean }) {
  const [id, setId] = useState(languages[0].id)
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [input, setInput] = useState('IIIT Guwahati')
  const [ready, setReady] = useState<boolean>()
  const [busy, setBusy] = useState(false)
  const [printed, setPrinted] = useState<Printed>()
  const gutter = useRef<HTMLDivElement>(null)
  // Escape hands Tab back to the browser, so a keyboard can leave the editor.
  const leaving = useRef(false)

  const language = languages.find(language => language.id === id)!
  const source = drafts[id] ?? language.starter
  const count = source.split('\n').length
  const write = (text: string) => setDrafts(drafts => ({ ...drafts, [id]: text }))

  useEffect(() => {
    if (!server) return
    fetch(base + '/api/run').then(response => response.json()).then(({ ready }) => setReady(ready), () => setReady(false))
  }, [server])

  async function run() {
    if (!ready || busy) return
    setBusy(true)
    setPrinted(undefined)
    try {
      const response = await fetch(base + '/api/run', {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ language: id, source, input }),
      })
      const result = await response.json()
      if (!response.ok) setPrinted({ head: 'NOT RUN', stderr: result.error })
      else {
        const { status, stdout, stderr, code, ms } = result as Outcome
        setPrinted({
          head: `${language.name}  ${verdicts[status]}${status === 'runtime' ? ` (exit code ${code})` : ''}${status === 'compile' ? '' : `  ${ms} ms`}`,
          good: status === 'ok', stdout, stderr,
        })
      }
    } catch {
      setPrinted({ head: 'NOT RUN', stderr: 'Could not reach the compiler. Check your connection.' })
    }
    setBusy(false)
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault()
      run()
    } else if (event.key === 'Tab' && !event.shiftKey && !leaving.current) {
      event.preventDefault()
      // The old command is the only insert that keeps undo working.
      document.execCommand('insertText', false, language.indent)
    } else if (event.key !== 'Shift') leaving.current = event.key === 'Escape'
  }

  const reason = !server ? 'Running code needs the board’s own server. This copy of the site has none, so you can write here but not run.'
    : ready === false ? 'The compiler is switched off right now. You can still write here.' : ''

  return <form className="compiler" onSubmit={event => { event.preventDefault(); run() }}>
    <style>{`.feed{--band:${language.band};--tone:${language.tone}}`}</style>
    <div className="controls">
      <label htmlFor="language">Language</label>
      <select id="language" value={id} autoComplete="off" onChange={event => setId(event.target.value)}>
        {languages.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
      </select>
      <span className="version">{language.version}</span>
      <button type="button" className="again" disabled={source === language.starter} onClick={() => write(language.starter)}>Start again</button>
      <button type="submit" disabled={!ready || busy} aria-describedby={reason ? 'no-run' : undefined}>{busy ? 'Running' : 'Run'}</button>
    </div>
    {reason && <p id="no-run" className="no-run">{reason}</p>}
    <label htmlFor="code">Code</label>
    <div className="editor">
      <div className="numbers" ref={gutter} aria-hidden="true">{Array.from({ length: count }, (_, i) => <span key={i}>{i + 1}</span>)}</div>
      <textarea id="code" value={source} rows={Math.min(Math.max(count, 12), 24)} maxLength={maxSource} wrap="off" aria-describedby="keys"
        spellCheck={false} autoComplete="off" autoCorrect="off" autoCapitalize="none"
        onChange={event => write(event.target.value)} onKeyDown={onKeyDown} onBlur={() => { leaving.current = false }}
        onScroll={event => { gutter.current!.scrollTop = event.currentTarget.scrollTop }} />
    </div>
    <p id="keys" className="keys">Tab indents. To leave with the keyboard, press Esc and then Tab. Ctrl and Enter runs it.</p>
    <div className="pair">
      <div className="input">
        <label htmlFor="input">Input</label>
        <textarea id="input" value={input} rows={4} maxLength={maxInput} spellCheck={false} autoComplete="off" autoCapitalize="none" onChange={event => setInput(event.target.value)} />
      </div>
      <div className="output">
        <p id="output">Output</p>
        <div role="log" aria-labelledby="output" aria-busy={busy} tabIndex={0}>
          {printed ? <div className="printed">
            <p className={printed.good ? 'right' : 'wrong'}>{printed.head}</p>
            {printed.stdout && <pre>{printed.stdout}</pre>}
            {printed.stderr && <pre className="wrong">{printed.stderr}</pre>}
            {printed.good && !printed.stdout && !printed.stderr && <p>It printed nothing.</p>}
          </div> : <p className="waiting">{busy ? 'Compiling and running…' : 'What your program prints lands here.'}</p>}
        </div>
      </div>
    </div>
  </form>
}
