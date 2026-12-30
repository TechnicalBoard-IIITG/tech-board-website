import type { ReactNode } from 'react'

// One reference picture for each resource group, about something its links teach.
// `alt` says everything the picture does.
const ink = '#17131f'
const paper = '#ece8f0'
const dim = '#b9b1c6'
const rose = '#f0899a'
const screen = '#d3dce8'

function Diagram({ title, alt, notes, children }: { title: string, alt: string, notes: [string, string], children: ReactNode }) {
  return <svg viewBox="0 0 440 370" role="img" aria-label={`${title}. ${alt}`} fontSize="15">
    <path d="M1 1H439V369H1z" fill="#221c2d" stroke="#6d637f" strokeWidth="2" />
    <text x="20" y="32" fill={rose} fontSize="18" fontWeight="600">{title}</text>
    {children}
    {notes.map((note, i) => <text key={note} x="20" y={332 + i * 22} fill={paper} fontSize="14.5">{note}</text>)}
  </svg>
}

// Steps for an input of size n, from 1 to 20. The chart stops at 100 steps.
const growth: [string, (n: number) => number, number, string][] = [
  ['2ⁿ', n => 2 ** n, Math.log2(100), rose], ['n²', n => n * n, 10, rose], ['n log n', n => n * Math.log2(n), 20, screen], ['n', n => n, 20, screen], ['log n', n => Math.log2(n), 20, screen],
]
const at = (n: number, steps: number) => [50 + n * 14, 282 - steps * 2.2].map(value => +value.toFixed(1))
const bigO = <Diagram title="How fast the work grows" notes={['One second is enough for roughly:', '2ⁿ to n = 20, n² to 5,000, n log n to 500,000']}
  alt="A chart of steps against input size. 2ⁿ and n² shoot up, n log n climbs steadily, n and log n stay low. In one second a program can manage roughly n = 20 for 2ⁿ, 5,000 for n² and 500,000 for n log n.">
  <path d="M50 58V282H346" fill="none" stroke={dim} strokeWidth="2" />
  <text transform="translate(38 170) rotate(-90)" textAnchor="middle" fill={dim}>steps</text><text x="190" y="303" textAnchor="middle" fill={dim}>size of the input, n</text>
  {growth.map(([name, steps, end, colour]) => {
    const points = Array.from({ length: 41 }, (_, i) => 1 + (end - 1) * i / 40)
    const [x, y] = at(end, steps(end))
    return <g key={name}>
      <path d={'M' + points.map(n => at(n, steps(n)).join(' ')).join('L')} fill="none" stroke={colour} strokeWidth="3" />
      <text x={end < 20 ? x - 6 : x + 8} y={end < 20 ? y - 6 : y + 5} fill={colour} fontWeight="600">{name}</text>
    </g>
  })}
</Diagram>

const circuit = <Diagram title="Light an LED with an Arduino" notes={['(5 V − 2 V) ÷ 220 Ω ≈ 14 mA through a red LED.', 'digitalWrite(13, HIGH) turns it on.']}
  alt="Pin 13 of an Arduino Uno goes through a 220 ohm resistor to the long leg of a red LED. The short leg goes to GND. About 14 milliamps flow, because 5 volts minus the 2 volts across the LED is divided by 220 ohms. digitalWrite(13, HIGH) turns it on.">
  <g fill="none" stroke={rose} strokeWidth="3" strokeLinejoin="round"><path d="M150 105H205l6-13 12 26 12-26 12 26 12-26 12 26 6-13H370V145" /><path d="M370 187V250H150" stroke={screen} /></g>
  <path d="M20 60H150V285H20z" fill="#12636b" stroke={screen} strokeWidth="2" /><path d="M20 78H46V118H20z" fill={dim} /><path d="M62 170H112V214H62z" fill={ink} />
  <path d="M140 95H160V115H140zM140 240H160V260H140z" fill={ink} stroke={screen} strokeWidth="2" />
  <g fill="#fff" fontWeight="600"><text x="134" y="110" textAnchor="end">13</text><text x="134" y="238" textAnchor="end">GND</text><text x="85" y="150" textAnchor="middle">Uno</text></g>
  <path d="M344 145H396L370 185zM344 187H396" fill={rose} stroke={rose} strokeWidth="3" strokeLinejoin="round" /><path d="M402 160l16-12M406 174l16-12" stroke={rose} strokeWidth="2.5" />
  <g fill={paper}><text x="244" y="80" textAnchor="middle">220 Ω</text><text x="334" y="150" textAnchor="end" fill={dim}>long leg, +</text><text x="334" y="194" textAnchor="end" fill={dim}>short leg, −</text><text x="402" y="200">LED</text></g>
</Diagram>

const training = <Diagram title="When to stop training" notes={['When validation loss turns up, the model has', 'started to memorise. Keep the one at the line.']}
  alt="A chart of loss against training time. Training loss keeps falling. Validation loss falls, then rises again once the model starts to memorise its examples. A dashed line marks the lowest validation loss, which is the model to keep.">
  <path d="M50 58V282H420" fill="none" stroke={dim} strokeWidth="2" /><path d="M210 66V282" stroke={paper} strokeWidth="2" strokeDasharray="5 6" />
  <text transform="translate(38 170) rotate(-90)" textAnchor="middle" fill={dim}>loss</text><text x="235" y="303" textAnchor="middle" fill={dim}>training time</text>
  <g fill="none" strokeWidth="3"><path d="M60 72C95 185 150 238 410 262" stroke={screen} /><path d="M60 64C95 160 150 190 210 190S350 165 410 105" stroke={rose} /></g>
  <circle cx="210" cy="190" r="7" fill={rose} /><text x="220" y="80" fill={paper}>keep this one</text>
  <g fontWeight="600"><text x="396" y="98" textAnchor="end" fill={rose}>validation</text><text x="410" y="244" textAnchor="end" fill={screen}>training</text></g>
</Diagram>

const places = ['your files', 'staged', 'your repo', 'GitHub']
const moves: [string, number, number][] = [['git add', 0, 1], ['git commit', 1, 2], ['git push', 2, 3], ['git fetch', 3, 2], ['git pull', 3, 0], ['git restore', 1, 0]]
const git = <Diagram title="Where Git keeps your work" notes={['git status shows what is changed and staged.', 'git restore throws away edits, so take care.']}
  alt="Work moves through four places: your files, staged, your repo and GitHub. git add stages your files, git commit saves them to your repo and git push sends them to GitHub. git fetch brings GitHub's commits to your repo and git pull brings them all the way to your files. git restore puts back the staged version and throws away edits. git status shows what is changed and staged.">
  {places.map((place, i) => <g key={place}><text x={62 + i * 105} y="68" textAnchor="middle" fill={paper} fontWeight="600">{place}</text><path d={`M${62 + i * 105} 80V304`} stroke="#6d637f" strokeWidth="2" /></g>)}
  {moves.map(([command, from, to], i) => {
    const [x, end, y] = [62 + from * 105, 62 + to * 105, 112 + i * 36]
    const back = to < from
    return <g key={command}>
      <path d={`M${x} ${y}H${end}M${end + (back ? 9 : -9)} ${y - 6}L${end} ${y}l${back ? 9 : -9} 6`} fill="none" stroke={back ? screen : rose} strokeWidth="3" strokeLinejoin="round" />
      <text x={(x + end) / 2} y={y - 8} textAnchor="middle" fill={back ? screen : rose} fontSize="14" stroke="#221c2d" strokeWidth="6" paintOrder="stroke">{command}</text>
    </g>
  })}
</Diagram>

const problem = <Diagram title="How to read a contest problem" notes={['Limits first, then the sample, then the story.', 'Try the smallest and largest input yourself.']}
  alt="A short example problem with notes. Its time limit of 1 second says how many steps you can afford. Its numbers go up to 10 to the power 18, too big for a 32-bit int, so use a 64-bit type. Run the sample before you submit. Read the limits first, then the sample, then the story, and try the smallest and largest input yourself.">
  <path d="M20 50H222V304H20z" fill={screen} />
  <g fill={ink}>
    <text x="34" y="76" fontSize="16" fontWeight="600">Add two numbers</text>
    <text x="34" y="106">Time limit: 1 s</text>
    <text x="34" y="142">Print a + b.</text><text x="34" y="164">0 ≤ a, b ≤ 10¹⁸</text>
    <text x="34" y="206" fontWeight="600">Sample input</text><text x="34" y="228">2 3</text><text x="34" y="260" fontWeight="600">Sample output</text><text x="34" y="282">5</text>
  </g>
  <g fill="none" stroke={rose} strokeWidth="2"><path d="M176 101H246M176 159H246M152 201H236V217H246" /></g>
  <g fill={paper}>
    <text x="254" y="106">how many steps</text><text x="254" y="126">you can afford</text>
    <text x="254" y="164">too big for int,</text><text x="254" y="184">so use 64 bits</text>
    <text x="254" y="222">run this before</text><text x="254" y="242">you submit</text>
  </g>
</Diagram>

export const groupArt: Record<string, ReactNode> = {
  'Programming': bigO, 'Technocrats': circuit, 'Mavericks': training, 'GDG on Campus': git, 'Made here': problem,
}
