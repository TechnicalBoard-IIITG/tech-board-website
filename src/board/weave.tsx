// A gamosa repeat grown from a word, so every choice weaves its own border.
export function pattern(seed: string) {
  let h = 2166136261
  for (const char of seed) { h ^= char.charCodeAt(0); h = Math.imul(h, 16777619) }
  const bits = Array.from({ length: 24 }, () => {
    h ^= h << 13; h ^= h >>> 17; h ^= h << 5
    return (h >>> 9) & 1
  })
  let d = ''
  for (let row = 0; row < 31; row++) for (let column = 0; column < 29; column++) {
    const x = Math.abs(column - 14)
    const y = Math.abs(row - 15)
    const m = x + y
    let on: boolean
    if (x === 14 || x === 12) on = true
    else if (x === 13) on = row % 2 === 0
    else if (y === 15 || y === 13) on = true
    else if (y === 14) on = x % 2 === 0
    else if (m === 11 || m === 12) on = true
    else if (m < 11) on = m < 2 || Boolean(bits[m]) !== (Math.abs(x - y) % 4 === 0 && Boolean(bits[12 + (m % 5)]))
    else on = m % 4 === 0 || (Boolean(bits[18]) && Math.abs(x - y) % 6 === 0)
    if (on) d += `M${column} ${row}h1v1h-1z`
  }
  return d
}

export function Weave({ seed, label }: { seed: string, label: string }) {
  return <div className="band">
    <svg role="img" aria-label={label}>
      <defs><pattern id="weave" width="87" height="93" patternUnits="userSpaceOnUse"><path d={pattern(seed)} transform="scale(3)" fill="#8f1f3c" /></pattern></defs>
      <rect width="100%" height="93" fill="url(#weave)" />
    </svg>
  </div>
}
