import { months } from './index'

// One description of the content drives both the admin form and validation.

export type Text = { type: 'text', label: string, hint?: string, long?: boolean, optional?: boolean, max?: number, hidden?: boolean, format?: 'url' | 'email' | 'student' | 'year' | 'count' | 'time' }
export type Choice = { type: 'choice', label: string, options: readonly string[] }
export type List = { type: 'list', label: string, hint?: string, item: string, of: Field, min?: number, max: number }
export type Group = { type: 'group', label: string, hint?: string, fields: Record<string, Field> }
export type Field = Text | Choice | List | Group

export const drawers = ['Programming', 'Technocrats', 'Mavericks', 'GDG on Campus', 'Made here'] as const
export const kinds = ['Start here', 'Go further', 'Look it up'] as const

const text = (label: string, rest: Partial<Text> = {}): Text => ({ type: 'text', label, ...rest })
const paragraph = (label: string, rest: Partial<Text> = {}) => text(label, { long: true, max: 400, ...rest })
const group = (label: string, fields: Record<string, Field>, hint?: string): Group => ({ type: 'group', label, fields, hint })
const list = (label: string, item: string, of: Field, max: number, rest: Partial<List> = {}): List => ({ type: 'list', label, item, of, max, ...rest })

const blank = 'Leave empty to show “To be announced”.'
const link = group('Link', { label: text('Label'), url: text('Address', { format: 'url', max: 300 }) })
const photo = text('Photo address', { format: 'url', max: 300, optional: true, hint: 'A link to an image that is already online.' })
const club = (label: string) => group(label, {
  coordinators: list('Coordinators', 'coordinator', group('Coordinator', { name: text('Name'), photo }), 6, { hint: 'Also shown on the team page. ' + blank }),
  queue: list('Event queue', 'event', group('Event', {
    title: text('Event'),
    when: text('Date and room', { optional: true, hint: blank }),
  }), 4),
  name: text('Full name'),
  short: text('Short name', { max: 24 }),
  description: paragraph('Homepage description'),
  intro: paragraph('Club page introduction'),
  offerings: list('What the club runs', 'activity', group('Activity', { name: text('Name'), about: paragraph('About', { max: 160 }) }), 4, { min: 1 }),
  join: paragraph('How to join'),
  links: list('Links', 'link', link, 4, { min: 1, hint: 'The first link is the club’s official page.' }),
})

export const contentFields = group('Website content', {
  clubs: group('Clubs', {
    programming: club('Programming Club'),
    mavericks: club('Mavericks'),
    technocrats: club('Technocrats'),
    gdg: club('GDG on Campus'),
  }),
  exchange: group('GDG switchboard', {
    members: text('Member count', { max: 6 }),
    partners: text('Contact for partners and speakers', { optional: true, hint: blank }),
    lines: list('Past events on the switchboard', 'line', group('Line', {
      name: text('Socket label', { max: 12 }), title: text('Event'), when: text('Date'), about: paragraph('About', { max: 160 }),
    }), 4, { min: 4, hint: 'The drawing has exactly four sockets.' }),
  }),
  events: list('Events', 'event', group('Event', {
    title: text('Event'),
    host: text('Club or host'),
    month: { type: 'choice', label: 'Month', options: months },
    year: text('Year', { optional: true, format: 'year', hint: 'Leave empty while the date is not confirmed.' }),
    details: text('Day, time and room', { optional: true }),
    signup: { type: 'choice', label: 'Registration', options: ['Closed', 'Open'] },
    seats: text('Places', { optional: true, format: 'count', hint: 'Leave empty for no set limit.' }),
    closes: text('Registration closes', { optional: true, format: 'time', hint: 'Indian time. Leave empty to close it by hand. It always closes when the event’s month is over.' }),
    // Registrations point at this. The server fills it in on the first save.
    id: text('Id', { optional: true, hidden: true }),
  }), 60, { hint: 'Shown on the events page and in the homepage terminal. Events move to the past once their month is over.' }),
  projects: list('Projects', 'project', group('Project', {
    name: text('Name', { max: 60 }),
    about: text('One line about it', { max: 80 }),
    club: { type: 'choice', label: 'Club', options: ['Programming', 'Technocrats', 'Mavericks', 'GDG on Campus'] },
    makers: text('Made by'),
    year: text('Year', { format: 'year' }),
    photo,
    url: text('Link', { format: 'url', max: 300, optional: true }),
  }), 60),
  entropy: group('Entropy', {
    next: text('Next edition', { optional: true, hint: blank }),
    about: paragraph('About'),
    detail: paragraph('Homepage details'),
    day: paragraph('By day'),
    night: paragraph('By night'),
    activities: list('Activities', 'activity', group('Activity', { name: text('Name', { max: 32 }), about: text('About', { max: 60 }) }), 7, { min: 7, hint: 'Each activity holds one letter of the word entropy, so there are always seven.' }),
    links: list('Links', 'link', link, 4),
    sponsors: list('Sponsors', 'sponsor', group('Sponsor', { label: text('Name'), url: text('Address', { format: 'url', max: 300 }) }), 20),
  }),
  contact: group('Homepage and contact', {
    roles: list('Board roles', 'role', group('Role', { role: text('Role'), name: text('Name', { optional: true, hint: blank }), photo }), 6, { hint: 'Also shown on the team page. Club coordinators are added automatically.' }),
    note: paragraph('Contact message'),
    email: text('Email', { format: 'email' }),
    address: paragraph('Address'),
  }),
  intro: paragraph('Homepage introduction'),
  directory: group('Gymkhana directory', {
    cultural: list('Cultural', 'club', text('Club'), 10),
    sports: list('Sports', 'club', text('Club'), 10),
    welfare: list('Welfare', 'club', text('Club'), 10),
  }, 'The four technical clubs come from the Clubs section.'),
  resources: list('Resource cards', 'card', group('Card', {
    title: text('Title'),
    about: paragraph('About', { max: 160 }),
    drawer: { type: 'choice', label: 'Drawer', options: drawers },
    kind: { type: 'choice', label: 'Kind', options: kinds },
    url: text('Address', { format: 'url', max: 300, optional: true, hint: 'Leave empty to show “Link coming soon”.' }),
  }), 200),
})

export const registrationFields = group('Registration', {
  event: text('Event'),
  name: text('Name'),
  email: text('Institute email', { format: 'student' }),
})

export type Errors = Record<string, string>

export function empty(field: Field): unknown {
  switch (field.type) {
    case 'text': return ''
    case 'choice': return field.options[0]
    case 'list': return Array.from({ length: field.min ?? 0 }, () => empty(field.of))
    case 'group': return Object.fromEntries(Object.entries(field.fields).map(([key, child]) => [key, empty(child)]))
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

function checkText(field: Text, value: string) {
  const max = field.max ?? 100
  if (!value) return field.optional ? '' : 'Fill this in.'
  if (value.length > max) return `Use ${max} characters or fewer.`
  if (field.format === 'year' && !/^20\d\d$/.test(value)) return 'Enter a year such as 2027.'
  if (field.format === 'count' && !/^[1-9]\d{0,3}$/.test(value)) return 'Enter a number from 1 to 9999.'
  if (field.format === 'time' && !(/^20\d\d-\d\d-\d\dT\d\d:\d\d$/.test(value) && Date.parse(value))) return 'Enter a date and time.'
  if (field.format === 'student' && !/^[a-z0-9._-]+@iiitg\.ac\.in$/.test(value)) return 'Use your institute email, ending in @iiitg.ac.in.'
  if (field.format === 'email' && !/^[^\s@<>"?&]+@[^\s@<>"?&]+\.[^\s@<>"?&]+$/.test(value)) return 'Enter an email address.'
  if (field.format === 'url') {
    // Only web addresses, so a saved link can never run a script.
    if (!URL.canParse(value) || !/^https?:$/.test(new URL(value).protocol)) return 'Enter a full address starting with https://'
  }
  return ''
}

// Returns a trimmed copy holding known fields only, plus messages keyed by path.
export function check(field: Field, value: unknown, path = '', errors: Errors = {}): { value: unknown, errors: Errors } {
  const at = (key: string | number) => path ? `${path}.${key}` : String(key)
  if (field.type === 'group') {
    const source = isRecord(value) ? value : {}
    return { errors, value: Object.fromEntries(Object.entries(field.fields).map(([key, child]) =>
      [key, check(child, source[key], at(key), errors).value])) }
  }
  if (field.type === 'list') {
    if (!Array.isArray(value)) {
      errors[path] = 'Send a list.'
      return { value: [], errors }
    }
    if (value.length < (field.min ?? 0)) errors[path] = `Keep at least ${field.min}.`
    if (value.length > field.max) {
      errors[path] = `Keep ${field.max} or fewer.`
      return { value: [], errors }
    }
    return { errors, value: value.map((item, i) => check(field.of, item, at(i), errors).value) }
  }
  if (typeof value !== 'string') {
    errors[path] = 'Fill this in.'
    return { value: '', errors }
  }
  const trimmed = value.trim()
  const problem = field.type === 'choice'
    ? field.options.includes(trimmed) ? '' : 'Pick one of the options.'
    : checkText(field, trimmed)
  if (problem) errors[path] = problem
  return { value: trimmed, errors }
}

// Older saves can miss fields added since. Take those from the defaults.
export function fill(field: Field, value: unknown, fallback: unknown): unknown {
  if (field.type === 'list' && field.of.type === 'group' && Array.isArray(value)) {
    const blank = empty(field.of) as object
    value = value.map(item => isRecord(item) ? { ...blank, ...item } : item)
  }
  if (field.type !== 'group') return Object.keys(check(field, value).errors).length ? fallback : value
  const source = isRecord(value) ? value : {}
  const spare = fallback as Record<string, unknown>
  return Object.fromEntries(Object.entries(field.fields).map(([key, child]) => [key, fill(child, source[key], spare[key])]))
}
