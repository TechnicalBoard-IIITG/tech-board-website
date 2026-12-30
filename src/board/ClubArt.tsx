import type { ReactNode } from 'react'
import { contourMap } from '../clubs/landscape'
import { clubArt } from '../content'
import { pattern } from './weave'

// One drawing for each resource group, made from that club's own page. Each fills
// whatever height its list needs, so nothing important sits near the edges.
const fill = { width: '100%', height: '100%', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': true } as const

// The fan-fold paper from the Programming printer.
const paper = <svg {...fill} preserveAspectRatio="xMinYMin slice" viewBox="0 0 560 420">
  <defs>
    <pattern id="fold" width="560" height="84" patternUnits="userSpaceOnUse"><path d="M0 0h560v84H0z" fill="#faf9f1" /><path d="M0 0h560v42H0z" fill="#e6f3e2" /></pattern>
    <pattern id="holes" width="40" height="28" patternUnits="userSpaceOnUse"><path d="M0 0h40v28H0z" fill="#faf9f1" /><circle cx="20" cy="14" r="6" fill="#17131f" /></pattern>
  </defs>
  <path d="M0 0h2000v2000H0z" fill="url(#fold)" /><path d="M0 0h40v2000H0z" fill="url(#holes)" /><path d="M40 0v2000" stroke="#8b968c" strokeWidth="2" strokeDasharray="2 5" />
  <g fill="#141b22" fontSize="22" fontWeight="600" style={{ whiteSpace: 'pre' }}>{clubArt.programming.split('\n').map((line, i) => <text key={i} x="68" y={50 + i * 42}>{line}</text>)}</g>
</svg>

// The finished robot from the Technocrats model kit, still in its frame.
const robot = <svg {...fill} viewBox="0 0 560 660">
  <path d="M-1000 -1000h3000v3000h-3000z" fill="#f1f0ea" />
  <g fill="none" strokeLinejoin="round"><path d="M-900 40H1500M-900 620H1500M60 -900V1500M500 -900V1500" stroke="#16285a" strokeWidth="20" /><path d="M-900 40H1500M-900 620H1500M60 -900V1500M500 -900V1500" stroke="#c3cbd8" strokeWidth="13" /></g>
  <g transform="translate(280 40)" color="#fff">
    <use href="#p-legs" y="440" /><use href="#p-arm" x="-112" y="224" color="#ff6a2b" /><use href="#p-arm" x="112" y="224" color="#ff6a2b" />
    <use href="#p-core" y="236" /><use href="#p-chain" y="338" color="#ff6a2b" /><use href="#p-head" y="104" /><use href="#p-scarf" y="182" />
  </g>
</svg>

// The loss landscape from the Mavericks page, around its lowest point.
function Landscape() {
  const { major, depths } = contourMap()
  return <svg {...fill} viewBox="800 330 560 420">
    <path d="M0 0h1440v820H0z" fill="#e9efe6" />
    {depths.map((d, i) => <path key={i} d={d} fill={['#c3dfdc', '#a4cfce', '#82bbbd'][i]} fillRule="evenodd" />)}
    <path d={major} fill="none" stroke="#98582a" strokeWidth="2.3" />
    <path d="M1290 350Q1330 470 1230 480T1090 560" fill="none" stroke="#fff" strokeWidth="9" /><path d="M1290 350Q1330 470 1230 480T1090 560" fill="none" stroke="#b3126b" strokeWidth="4" />
    <circle cx="1090" cy="560" r="14" fill="#b3126b" stroke="#fff" strokeWidth="4" />
  </svg>
}

// Woven cords and four colors from the GDG exchange.
const cords = <svg {...fill} preserveAspectRatio="xMidYMin slice" viewBox="0 0 560 420">
  <defs><pattern id="cord" width="72" height="88" patternUnits="userSpaceOnUse" patternTransform="translate(-36 0)">
    <path d="M36 4L68 44L36 84L4 44zM36 20L20 44L36 68L52 44z" fill="#bd2230" fillRule="evenodd" /><path d="M36 35L43 44L36 53L29 44zM0 0H11L0 14zM72 0V14L61 0zM0 88V74L11 88zM72 88H61L72 74z" fill="#bd2230" />
  </pattern></defs>
  <path d="M-1000 0h3000v3000h-3000z" fill="#fff" />
  {[['#4285f4', 115, 150], ['#ea4335', 225, 250], ['#f9ab00', 335, 110], ['#34a853', 445, 210]].map(([color, x, length]) => <g key={x} transform={`translate(${x} 0)`} strokeLinejoin="round">
    <path d={`M0 -60V${length}`} stroke="#1f1f1f" strokeWidth="76" /><path d={`M0 -60V${length}`} stroke="#fff" strokeWidth="68" /><path d={`M0 -60V${length}`} stroke="url(#cord)" strokeWidth="68" />
    <g transform={`translate(0 ${length})`} stroke="#1f1f1f" strokeWidth="4"><path d="M-46 0H46V88Q46 102 32 102H-32Q-46 102 -46 88z" fill={String(color)} /><path d="M-46 24H46M-46 48H46M-46 72H46" /><path d="M-18 102H18V146L8 166Q0 176 -8 166L-18 146z" fill="#d9dce1" /></g>
  </g>)}
</svg>

// A gamosa, because this group is made here.
const gamosa = <svg {...fill} viewBox="0 0 560 420">
  <defs><pattern id="made" width="145" height="155" patternUnits="userSpaceOnUse"><path d={pattern('Made here')} transform="scale(5)" fill="#8f1f3c" /></pattern></defs>
  <path d="M-1000 -1000h3000v3000h-3000z" fill="#f4f1ee" /><path d="M-1000 -1000h3000v3000h-3000z" fill="url(#made)" />
</svg>

export const groupArt: Record<string, ReactNode> = {
  'Programming': paper, 'Technocrats': robot, 'Mavericks': <Landscape />, 'GDG on Campus': cords, 'Made here': gamosa,
}
