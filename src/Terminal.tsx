'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { boardPath, boardPages, clubPath, newestFirst, pageName, writeTo, type BoardPageId, type Club, type ClubId, type Content } from './content'

type Props = {
  clubs: (Club & { id: ClubId })[]
  boards: Record<string, string[]>
  events: Content['events']
  festival: string
}

function output(command: string, { clubs, boards, events, festival }: Props) {
  switch (command) {
    case 'help':
      return `ls clubs       list clubs
cat <club>     read a club profile
cat clubs/*    read all four profiles
entropy        festival details
events         event log
tree           Gymkhana directory
projects       things students have built
team           who runs the board
resources      places to learn, by club
write-ups      posts written by students
contact        contact the Technical Board
clear          clear terminal`
    case 'ls':
    case 'ls clubs':
    case 'ls clubs/':
      return <>
        {clubs.map(club => <a key={club.id} href={'#' + club.id}>
          {(club.id + '/').padEnd(15)}{club.name}{club.id === 'gdg' && ' (formerly GDSC)'}
        </a>)}
        <span>Type help to see what else works here.</span>
      </>
    case 'entropy':
    case 'man entropy':
      return <><a href="#entropy">Entropy</a>{festival}<a href={boardPath('entropy')}>open entropy/</a></>
    case 'log':
    case 'events':
    case 'git log --events':
      return <>{newestFirst(events).map(({ month, year, title, host }) => [month.slice(0, 3), year || 'TBA', ' ' + title, ' ' + host].join(' ')).join('\n')}
        <a href={boardPath('events')}>open events/</a></>
    case 'tree':
    case 'tree ~/gymkhana':
      return <><a href="#gymkhana">Students’ Gymkhana Council</a>
        {Object.entries(boards).map(([name, members]) => name + '/ ' + members.join(', ')).join('\n')}
      </>
    case 'ls board':
      return boardPages.map(id => <a key={id} href={boardPath(id)}>open {pageName(id)}/</a>)
    case 'projects':
    case 'team':
    case 'resources':
      return <a href={boardPath(command as BoardPageId)}>open {command}/</a>
    case 'writeups':
    case 'write-ups':
      return <a href={boardPath('writeups')}>open write-ups/</a>
    case 'who':
    case 'contact':
      return <><a href="#contact">Technical Board</a><a href={writeTo('A question')}>write to the board</a></>
  }
  const path = /^cat (?:clubs\/)?([a-z]+|\*)\/?$/.exec(command)?.[1]
  const matches = clubs.filter(club => path === '*' || path === club.id)
  if (!matches.length) return 'Unknown command or club. Type help for available commands.'
  return matches.map(club => <div key={club.id}>
    <a href={'#' + club.id}>{club.name}</a>{club.description}
    <a href={clubPath(club.id)}>open {club.id}/</a>
  </div>)
}

export function Terminal(props: Props) {
  const [commands, setCommands] = useState(['ls clubs'])
  const input = useRef<HTMLInputElement>(null)
  const log = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const area = log.current
    if (area) area.scrollTop = area.lastElementChild instanceof HTMLElement ? area.lastElementChild.offsetTop : 0
  }, [commands])

  function run(raw: string) {
    const command = raw.trim().toLowerCase().replace(/\s+/g, ' ')
    if (!command) return
    setCommands(history => command === 'clear' ? [] : [...history.slice(-29), command])
    if (input.current) {
      input.current.value = ''
      input.current.focus({ preventScroll: true })
    }
  }

  return <section aria-label="Terminal" className="terminal">
    <div className="titlebar" aria-hidden="true">techboard@iiitg: ~</div>
    <div className="screen">
      <div className="output" ref={log} role="log" aria-label="Command output" tabIndex={0}>
        {commands.map((command, i) => <div key={i + ':' + command}>
          <div><span className="prompt">~ $</span> {command}</div>
          {output(command, props)}
        </div>)}
      </div>
      <form onSubmit={event => { event.preventDefault(); run(input.current!.value) }}>
        <label className="prompt" htmlFor="command">~ $</label>
        <input id="command" ref={input} aria-label="Terminal command" placeholder="try help" autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={120} />
        <button>run</button>
      </form>
    </div>
    <div className="shortcuts">
      {['help', ...props.clubs.map(club => 'cat ' + club.id), 'entropy', 'tree'].map(command =>
        <button key={command} onClick={() => run(command)}>{command}</button>
      )}
    </div>
  </section>
}
