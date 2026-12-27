'use client'

import { useState } from 'react'
import { mailto } from '../content'
import { Weave } from './weave'

const greetings: Record<string, string> = {
  'Anyone kind': 'Hello, is anyone there?',
  'Faculty coordinator': 'Good evening. I have a proposal.',
  'General secretary': 'Hello. I have a question about the board.',
  'Programming Club': 'Hello. It works on my machine.',
  'Technocrats': 'Hello. It moved by itself.',
  'Mavericks': 'Hello. My loss went up.',
  'GDG on Campus': 'Hello. When is the next event?',
}

export function Letter({ people, email, address }: { people: string[], email: string, address: string }) {
  const [to, setTo] = useState('Anyone kind')
  return <>
    <div className="columns">
      <div>
        <p>Choose who it’s for and we’ll address it. Everything lands at the gymkhana first.</p>
        <div className="actions" role="group" aria-label="Who it’s for">
          {['Anyone kind', ...people].map(name => <button key={name} className="button hollow" type="button" aria-pressed={name === to} onClick={() => setTo(name)}>{name}</button>)}
        </div>
      </div>
      <div className="letter-paper light">
        <div role="status"><p><span>to:</span> {to}</p><p><span>from:</span> you, a future member</p></div>
        <p key={to} className="hello">{greetings[to] ?? 'Hello. I have a question.'}<span className="cursor" aria-hidden="true" /></p>
        <address>Technical Board, {address}</address>
        <a className="button" href={mailto(email, 'For the Technical Board: ' + to)}>send to {email}</a>
      </div>
    </div>
    <Weave seed={to} label="A gamosa border that changes with who you write to" />
  </>
}
