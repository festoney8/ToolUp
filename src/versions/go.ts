// go/version strips custom toolchain suffixes before applying internal/gover rules.
function parse(raw: string) {
  const match = /^go(0|[1-9]\d*)(?:\.(0|[1-9]\d*)(?:\.(0|[1-9]\d*)|([a-z]+)(0|[1-9]\d*)?)?)?$/.exec(
    raw.split('-', 1)[0]!,
  )
  if (!match) return
  const [, major, minor = '0', patch, kind = '', pre] = match
  // Starting at 1.21 a language version precedes the first release candidate.
  const implicitPatch = !kind && BigInt(minor) < 21n ? 0n : -1n
  return [BigInt(major!), BigInt(minor), patch ? BigInt(patch) : implicitPatch, kind, pre ? BigInt(pre) : -1n]
}

export function valid(value: string) {
  return !!parse(value)
}

export function compare(left: string, right: string) {
  const a = parse(left)
  const b = parse(right)
  if (!a || !b) return Number(!!a) - Number(!!b)
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return a[i]! < b[i]! ? -1 : 1
  }
  return 0
}
