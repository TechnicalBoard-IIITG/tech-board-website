import { months, subjects, topics } from './index'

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
  links: list('Links', 'link', link, 8, { min: 1, hint: 'The first link is the club’s official page. Add Instagram, LinkedIn, GitHub or anything else after it. They show on the club’s page and the homepage.' }),
})

const heading = (label: string, rest: Partial<Text> = {}) => text(label, { max: 60, ...rest })
const twoLines = (label: string) => paragraph(label, { max: 60, hint: 'Start a new line where the heading should break.' })
const join = { joinTitle: heading('Last section heading'), join: paragraph('Last section') }
const clubHeadings = {
  offeringsTitle: heading('Heading above what the club runs'),
  queueTitle: heading('Heading above the event queue'),
  joinTitle: heading('Heading above how to join'),
}
const about = {
  note: text('Line in the homepage list'),
  description: paragraph('Description for search engines', { max: 200 }),
  title: twoLines('Main heading'),
  about: paragraph('Text under the main heading'),
}
const floor = (label: string) => group(label, {
  about: text('About'),
  ideas: list('Ideas for empty windows', 'idea', text('Idea', { max: 60, hint: 'Finishes “It could be…”' }), 3, { min: 3 }),
})
const pageFields = group('Pages', {
  home: group('Homepage headings', {
    wireTitle: heading('Heading beside the terminal'),
    more: paragraph('Second paragraph'),
    clubsTitle: heading('Heading above the clubs'),
    gymkhana: paragraph('Text above the Gymkhana directory'),
    contactTitle: heading('Contact heading'),
  }),
  programming: group('Programming page', {
    compilerTitle: heading('Heading above the editor'), compiler: paragraph('Text above the editor'), ...clubHeadings,
  }),
  mavericks: group('Mavericks page', {
    tagline: text('Line under the name'), introTitle: heading('Heading above the introduction'), ...clubHeadings,
  }),
  technocrats: group('Technocrats page', {
    steps: list('Steps', 'step', group('Step', { name: heading('Heading'), about: paragraph('About') }), 3, { min: 3, hint: 'Each step has its own drawing, so there are always three.' }),
    cautions: list('Cautions', 'caution', text('Caution', { max: 60 }), 3, { min: 3 }),
    ...clubHeadings,
  }),
  gdg: group('GDG page', { directoryTitle: heading('Heading above the cards'), ...clubHeadings, notice: paragraph('Notice at the end') }),
  entropy: group('Entropy page', {
    note: about.note,
    activitiesTitle: heading('Heading above the faders'), activities: paragraph('Text above the faders'),
    dayTitle: heading('Day heading'), nightTitle: heading('Night heading'),
    sponsorTitle: heading('Sponsor heading'), sponsor: paragraph('Text for sponsors'),
  }),
  events: group('Events page', {
    ...about, logTitle: heading('Heading above past events'), registerTitle: heading('Heading above registration'), ...join,
  }),
  projects: group('Projects page', {
    ...about,
    floors: group('Floors', { programming: floor('Programming'), technocrats: floor('Technocrats'), mavericks: floor('Mavericks'), gdg: floor('GDG on Campus') }),
    ...join,
  }),
  team: group('Team page', { ...about, joinTitle: heading('Contact form heading'), join: paragraph('Text above the contact form') }),
  resources: group('Resources page', { ...about, stockTitle: heading('Heading above the list'), ...join, smallPrint: paragraph('Small print') }),
  writeups: group('Write-ups page', {
    ...about, listTitle: heading('Heading above the list'),
    emptyTitle: heading('Heading while the list is empty'), empty: paragraph('Text while the list is empty'),
    joinTitle: heading('Form heading'), join: paragraph('Text above the form'),
  }),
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
    links: list('Links', 'link', link, 8, { hint: 'Instagram, X, LinkedIn or anything else. Shown on the Entropy page and the homepage.' }),
    sponsors: list('Sponsors', 'sponsor', group('Sponsor', { label: text('Name'), url: text('Address', { format: 'url', max: 300 }) }), 20),
  }),
  contact: group('Homepage and contact', {
    roles: list('Board roles', 'role', group('Role', { role: text('Role'), name: text('Name', { optional: true, hint: blank }), photo }), 6, { hint: 'Also shown on the team page. Club coordinators are added automatically.' }),
    note: paragraph('Contact message'),
    address: paragraph('Postal address'),
    links: list('Board links', 'link', link, 8, { hint: 'The Technical Board’s own Instagram, LinkedIn, GitHub or anything else. Shown on the homepage and the team page.' }),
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
  pages: pageFields,
})

export const registrationFields = group('Registration', {
  event: text('Event'),
  name: text('Name'),
  email: text('Institute email', { format: 'student' }),
})

// What visitors can send. The labels and hints appear in /admin too.
export const messageFields = group('Message', {
  to: text('Who it’s for'),
  about: { type: 'choice', label: 'About', options: subjects },
  name: text('Name'),
  email: text('Email', { format: 'email' }),
  message: text('Message', { long: true, max: 3000 }),
})
export const writeupFields = group('Write-up', {
  title: text('Title', { max: 120 }),
  author: text('Name'),
  topic: { type: 'choice', label: 'Topic', options: topics },
  summary: paragraph('Summary', { max: 240 }),
  url: text('Link', { format: 'url', max: 300, optional: true, hint: 'For something published elsewhere.' }),
  body: text('Article', { long: true, max: 20000, optional: true }),
})
export function checkWriteup(value: unknown) {
  const checked = check(writeupFields, value)
  const { url, body } = checked.value as Record<string, string>
  if (!url === !body) checked.errors[url ? 'url' : 'body'] ??= url ? 'Send a link or an article, not both.' : 'Write an article or add a link.'
  return checked
}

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

// Only web addresses, so a link can never run a script.
export const isWeb = (url: string) => URL.canParse(url) && /^https?:$/.test(new URL(url).protocol)

function checkText(field: Text, value: string) {
  const max = field.max ?? 100
  if (!value) return field.optional ? '' : 'Fill this in.'
  if (value.length > max) return `Use ${max} characters or fewer.`
  if (field.format === 'year' && !/^20\d\d$/.test(value)) return 'Enter a year such as 2027.'
  if (field.format === 'count' && !/^[1-9]\d{0,3}$/.test(value)) return 'Enter a number from 1 to 9999.'
  if (field.format === 'time' && !(/^20\d\d-\d\d-\d\dT\d\d:\d\d$/.test(value) && Date.parse(value))) return 'Enter a date and time.'
  if (field.format === 'student' && !/^[a-z0-9._-]+@iiitg\.ac\.in$/.test(value)) return 'Use your institute email, ending in @iiitg.ac.in.'
  if (field.format === 'email' && !/^[^\s@<>"?&]+@[^\s@<>"?&]+\.[^\s@<>"?&]+$/.test(value)) return 'Enter an email address.'
  if (field.format === 'url' && !isWeb(value)) return 'Enter a full address starting with https://'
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
