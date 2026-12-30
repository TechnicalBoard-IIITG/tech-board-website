'use client'

import { useEffect, useState } from 'react'
import { subjects } from '../content'
import { SendForm } from './SendForm'

const greetings: Record<string, string> = {
  'Anyone kind': 'Hello, is anyone there?',
  'Faculty coordinator': 'Good evening. I have a proposal.',
  'General secretary': 'Hello. I have a question about the board.',
  'Programming Club': 'Hello. It works on my machine.',
  'Technocrats': 'Hello. It moved by itself.',
  'Mavericks': 'Hello. My loss went up.',
  'GDG on Campus': 'Hello. When is the next event?',
}

export function Letter({ people, address, about, open }: { people: string[], address: string, about: string, open: boolean }) {
  const [to, setTo] = useState(people[0])
  const [subject, setSubject] = useState<string>(subjects[0])

  // Links from other pages say who and what the letter is for.
  useEffect(() => {
    const asked = new URLSearchParams(location.search)
    setTo(people.find(name => name === asked.get('to')) ?? people[0])
    setSubject(subjects.find(name => name === asked.get('about')) ?? subjects[0])
  }, [])

  return <SendForm className="columns" path="/api/messages" open={open} button="send the letter"
    note="We keep your name, email and message so the board can answer. Only its editors can see them, and they can delete them if you ask.">
    <div>
      <p>{about}</p>
      <fieldset className="actions">
        <legend>Who it’s for</legend>
        {people.map(name => <label key={name} className="button hollow">
          <input type="radio" name="to" value={name} checked={name === to} onChange={() => setTo(name)} />{name}
        </label>)}
      </fieldset>
      <label>What it’s about <select name="about" value={subject} onChange={event => setSubject(event.target.value)}>
        {subjects.map(name => <option key={name}>{name}</option>)}
      </select></label>
    </div>
    <div className="letter-paper light">
      <p><span>to:</span> {to}</p>
      <label>from: <input name="name" autoComplete="name" placeholder="your name" maxLength={100} required /></label>
      <label>reply to: <input name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={100} required /></label>
      <label>message: <textarea key={to} className="hello" name="message" rows={6} maxLength={3000} required placeholder={greetings[to] ?? 'Hello. I have a question.'} /></label>
      <address>Technical Board, {address}</address>
    </div>
  </SendForm>
}
