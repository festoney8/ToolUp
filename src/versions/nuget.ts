// NuGetVersion.TryParse allows up to four Int32 components and normalizes missing parts to zero.
const maxInt = 2147483647

function parse(raw: string) {
  const match =
    /^(\d+(?:\s*\.\s*\d+){0,3})\s*(?:-([a-z0-9-]+(?:\.[a-z0-9-]+)*))?(?:\+[a-z0-9-]+(?:\.[a-z0-9-]+)*)?$/i.exec(
      raw.trim(),
    )
  if (!match) return
  const numbers = match[1]!.split('.').map(Number)
  const labels = match[2]?.toUpperCase().split('.') ?? []
  if (numbers.some((n) => n > maxInt) || labels.some((label) => /^0\d+$/.test(label))) return
  return { numbers, labels }
}

export function valid(value: string) {
  return !!parse(value)
}

function numeric(label: string) {
  return /^-?\d+$/.test(label) && Number(label) <= maxInt && Number(label) >= -2147483648
}

export function compare(left: string, right: string) {
  const a = parse(left)
  const b = parse(right)
  if (!a || !b) return Number(!!a) - Number(!!b)
  for (let i = 0; i < 4; i++) {
    const diff = (a.numbers[i] ?? 0) - (b.numbers[i] ?? 0)
    if (diff) return Math.sign(diff)
  }
  const x = a.labels
  const y = b.labels
  if (!x.length || !y.length) return Math.sign(y.length - x.length)
  for (let i = 0; i < Math.min(x.length, y.length); i++) {
    const l = x[i]!
    const r = y[i]!
    if (l === r) continue
    const leftNumeric = numeric(l)
    if (leftNumeric !== numeric(r)) return leftNumeric ? -1 : 1
    if (!leftNumeric) return l < r ? -1 : 1
    if (Number(l) !== Number(r)) return Math.sign(Number(l) - Number(r))
  }
  return Math.sign(x.length - y.length)
}
