import type { Link } from '../content'

// Instagram and other places outside the site, from /admin. Shows nothing until there is one.
export function Elsewhere({ links }: { links: Link[] }) {
  return links.length > 0 && <ul className="elsewhere">{links.map(({ label, url }, i) => <li key={i}><a href={url}>{label}</a></li>)}</ul>
}
