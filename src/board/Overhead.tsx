// The pole between the words and the machine. It is placed by the layout, not scaled with the window,
// so the words stay clear of it at any size. x = 0 is the middle of the gap, y = 0 the top of the stage.
export function Overhead({ onward }: { onward?: boolean }) {
  return <svg className="overhead" width="1" height="1" aria-hidden="true">
    {/* Off the left edge, then down behind the machine. */}
    <path d="M0 24Q-1300 100 -2600 10M0 43Q-1300 119 -2600 29M0 24Q80 150 240 330M0 43Q60 170 210 350" />
    {onward && <path d="M0 24Q1300 100 2600 10" />}
    <path className="pulse" d="M-1080 58.5Q-540 55.6 0 24" pathLength="100" />
    <path className="post" d="M-7 0h14l5 3000h-24zM-48 21h96v7h-96zM-36 40h72v6h-72z" />
  </svg>
}
