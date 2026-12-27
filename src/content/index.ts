export const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

export const homePath = base + '/'
export const clubPath = (id: string) => `${base}/${id}`
export const resourcesPath = base + '/resources'

// Order along the wire.
export const clubIds = ['programming', 'mavericks', 'technocrats', 'gdg'] as const
export type ClubId = typeof clubIds[number]

export type Link = { label: string, url: string }
export type Entry = { name: string, about: string }
export type Slot = { title: string, when: string }
export type Club = {
  name: string
  short: string
  description: string
  intro: string
  coordinators: string[]
  links: Link[]
  offerings: Entry[]
  queue: Slot[]
  join: string
}
export type Line = { name: string, title: string, when: string, about: string }
export type Resource = { drawer: string, kind: string, title: string, about: string, url: string }
export type Content = {
  intro: string
  clubs: Record<ClubId, Club>
  exchange: { members: string, partners: string, lines: Line[] }
  entropy: { about: string, detail: string, activities: string[], next: string, links: Link[] }
  directory: { cultural: string[], sports: string[], welfare: string[] }
  contact: { note: string, email: string, address: string, roles: { role: string, name: string }[] }
  events: { when: string, title: string, host: string }[]
  resources: Resource[]
}

export const pending = 'To be announced'
export const orPending = (value: string) => value || pending
export const names = (people: string[]) => people.join(', ') || pending
export const host = (url: string) => new URL(url).hostname.replace(/^www\./, '')
export const upNext = ({ queue }: Club): Slot[] => queue.length ? queue : [{ title: 'Next event', when: '' }]
export const clubList = (content: Content) => clubIds.map(id => ({ id, ...content.clubs[id] }))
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
