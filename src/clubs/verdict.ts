type Formula = (k: number) => number
export type Line = { text: string, tone?: 'strong' | 'wrong' | 'right', bold?: boolean }

// A small recursive parser for + - * / ^, brackets and implied products like 2k.
function compile(source: string): Formula {
  const text = source.replace(/\s+/g, '').replace(/\*\*/g, '^').replace(/n/gi, 'k').toLowerCase()
  let i = 0

  function fail(): never {
    throw new Error(i < text.length ? `unexpected "${text[i]}"` : 'the formula ends too early')
  }
  function atom(): Formula {
    if (text[i] === '-') {
      i++
      const value = power()
      return k => -value(k)
    }
    if (text[i] === '(') {
      i++
      const value = sum()
      if (text[i] !== ')') fail()
      i++
      return value
    }
    if (text[i] === 'k') {
      i++
      return k => k
    }
    const digits = /^\d+(\.\d+)?/.exec(text.slice(i))
    if (!digits) return fail()
    i += digits[0].length
    return () => Number(digits[0])
  }
  function power(): Formula {
    const base = atom()
    if (text[i] !== '^') return base
    i++
    const exponent = power()
    return k => base(k) ** exponent(k)
  }
  function product(): Formula {
    let left = power()
    for (;;) {
      const previous = left
      if (text[i] === '*' || text[i] === '/') {
        const operator = text[i++]
        const right = power()
        left = operator === '*' ? k => previous(k) * right(k) : k => previous(k) / right(k)
      } else if (i < text.length && /[k(\d]/.test(text[i])) {
        const right = power()
        left = k => previous(k) * right(k)
      } else return left
    }
  }
  function sum(): Formula {
    let left = product()
    while (text[i] === '+' || text[i] === '-') {
      const previous = left
      const operator = text[i++]
      const right = product()
      left = operator === '+' ? k => previous(k) + right(k) : k => previous(k) - right(k)
    }
    return left
  }

  const formula = sum()
  if (i < text.length) fail()
  return formula
}

export function judge(source: string): Line[] {
  const lines: Line[] = [{ text: 'SUBMITTED  creases(k) = ' + source, tone: 'strong' }]
  let formula: Formula
  try {
    formula = compile(source)
  } catch (error) {
    return [...lines, { text: 'COMPILATION ERROR: ' + (error as Error).message, tone: 'wrong', bold: true }]
  }
  for (const [test, k] of [1, 2, 3, 0, 10].entries()) {
    const expected = 2 ** k - 1
    const got = formula(k)
    if (!(Math.abs(got - expected) < 1e-6)) {
      const shown = Number.isFinite(got) ? Math.round(got * 1000) / 1000 : 'not a number'
      return [...lines,
        { text: 'WRONG ANSWER ON TEST ' + (test + 1), tone: 'wrong', bold: true },
        { text: `k = ${k}. Expected ${expected}, got ${shown}.`, tone: 'wrong' }]
    }
    lines.push({ text: `TEST ${test + 1}  k = ${k}  ...... OK` })
  }
  return [...lines,
    { text: 'ACCEPTED', tone: 'right', bold: true },
    { text: 'Every fold doubles the layers, so each one adds twice as many creases. See you at the next contest.', tone: 'right' }]
}
