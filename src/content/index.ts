import type { pages } from './pages'

export const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

export const homePath = base + '/'
export const clubPath = (id: string) => `${base}/${id}`

// Pages about the whole board, in the order the wire visits them.
export const boardPages = ['entropy', 'events', 'projects', 'team', 'resources', 'writeups'] as const
export type BoardPageId = typeof boardPages[number]
export const boardPath = (id: BoardPageId) => `${base}/${id}`
export const pageName = (id: BoardPageId) => id === 'writeups' ? 'write-ups' : id

// Order along the wire.
export const clubIds = ['programming', 'mavericks', 'technocrats', 'gdg'] as const
export type ClubId = typeof clubIds[number]

export type Link = { label: string, url: string }
export type Entry = { name: string, about: string }
export type Person = { name: string, photo: string }
export type Slot = { title: string, when: string }
export type Club = {
  name: string
  short: string
  description: string
  intro: string
  coordinators: Person[]
  links: Link[]
  offerings: Entry[]
  queue: Slot[]
  join: string
}
export type Line = { name: string, title: string, when: string, about: string }
export type Resource = { drawer: string, kind: string, title: string, about: string, url: string }
export type BoardEvent = { title: string, host: string, month: string, year: string, details: string, signup: string, seats: string, closes: string, id: string }
export type Project = { club: string, name: string, about: string, makers: string, year: string, photo: string, url: string }
export type Content = {
  intro: string
  clubs: Record<ClubId, Club>
  exchange: { members: string, lines: Line[] }
  entropy: { about: string, detail: string, day: string, night: string, activities: Entry[], next: string, links: Link[], sponsors: Link[] }
  directory: { cultural: string[], sports: string[], welfare: string[] }
  contact: { note: string, address: string, links: Link[], roles: (Person & { role: string })[] }
  events: BoardEvent[]
  projects: Project[]
  resources: Resource[]
  pages: typeof pages
}

export const pending = 'To be announced'
export const orPending = (value: string) => value || pending
export const names = (people: Person[]) => people.map(({ name }) => name).join(', ') || pending
export const host = (url: string) => new URL(url).hostname.replace(/^www\./, '')
export const upNext = ({ queue }: Club): Slot[] => queue.length ? queue : [{ title: 'Next event', when: '' }]
export const slug = (name: string) => name.toLowerCase().replace(/\s+/g, '-')

export const topics = ['Programming', 'Mavericks', 'Technocrats', 'GDG on Campus', 'Entropy', 'Something else'] as const
export const subjects = ['A question', 'Joining a club', 'An event', 'A project', 'A resource', 'Sponsoring Entropy', 'My event registration'] as const
export const clubTitle = ({ name }: Club) => name.split(',')[0]
// Everyone the contact form can address.
export const recipients = (content: Content) =>
  ['Anyone kind', ...content.contact.roles.map(({ role }) => role), ...clubList(content).map(clubTitle)]
// Opens the contact form on Team, already filled in.
export const writeTo = (about: typeof subjects[number], to = 'Anyone kind') =>
  `${boardPath('team')}?${new URLSearchParams({ to, about })}#join`

export const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const
const position = ({ month, year }: BoardEvent) => Number(year) * 12 + months.indexOf(month as typeof months[number])
// An event stays upcoming until its month is over, or while its year is unknown.
export const isPast = (event: BoardEvent, now = new Date()) =>
  Boolean(event.year) && position(event) < now.getFullYear() * 12 + now.getMonth()
// Closing times are written in Indian time, wherever the server runs.
const indianTime = () => new Date(Date.now() + 5.5 * 3_600_000).toISOString().slice(0, 16)
export const isOpen = (event: BoardEvent) =>
  Boolean(event.id) && event.signup === 'Open' && !isPast(event) && (!event.closes || indianTime() < event.closes)
export const newestFirst = (events: BoardEvent[]) => events.toSorted((a, b) => position(b) - position(a))
export const clubList = (content: Content) => clubIds.map(id => ({ id, ...content.clubs[id] }))
// Every page along the wire. It is a loop, so the last one leads back to the first.
export const wireStops = (content: Content): { id: ClubId | BoardPageId, name: string, path: string }[] => [
  ...clubList(content).map(({ id, short }) => ({ id, name: short, path: clubPath(id) })),
  ...boardPages.map(id => ({ id, name: pageName(id)[0].toUpperCase() + pageName(id).slice(1), path: boardPath(id) })),
]
export const boards = (content: Content) => ({
  technical: clubList(content).map(club => club.short),
  ...content.directory,
})

// Drawings are part of the design, so they stay in code.
export const clubArt: Record<ClubId, string> = {
  programming: `#include <bits/stdc++.h>
int main() {
  int t; cin >> t;
  while (t--) solve();
}

$ g++ a.cpp && ./a.out < in
Accepted`,
  mavericks: `loss
 | *
 |  *
 |   *
 |    **
 |      ***
 |         *********
 +-------------------- epoch`,
  technocrats: `       |
    .--+--.
    | o o |
    '--+--'
  .----+----.
 =|  [###]  |=
  '-+-----+-'
   (_)   (_)`,
  gdg: String.raw`*   merge: ship it
|\
| * fix: works on my machine
| * feat: first pull request
|/
* docs: hello, open source
|
* init`,
}
