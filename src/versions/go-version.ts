interface GoVersionParts {
  readonly major: string
  readonly minor: string
  readonly patch: string
  readonly kind: string
  readonly prerelease: string
}

const integer = '(?:0|[1-9][0-9]*)'
const goVersionPattern = new RegExp(
  '^go(' + integer + ')(?:\\.(' + integer + ')(?:\\.(' + integer + ')|([a-z]+)(' + integer + ')?)?)?$',
)

// Follow go/version for the toolchain suffix and internal/gover for the version itself.
// https://go.dev/src/go/version/version.go
// https://go.dev/src/internal/gover/gover.go
export function parseGoVersion(raw: string): GoVersionParts | undefined {
  const suffixStart = raw.indexOf('-')
  const version = suffixStart === -1 ? raw : raw.slice(0, suffixStart)
  const parts = goVersionPattern.exec(version)
  if (!parts) return undefined

  const [, major = '', minor = '0', patch, kind = '', prerelease = ''] = parts
  // Before Go 1.21, a bare major.minor is equivalent to major.minor.0.
  const defaultPatch = !kind && compareDecimal(minor, '21') < 0 ? '0' : ''
  return { major, minor, patch: patch ?? defaultPatch, kind, prerelease }
}

export function compareGoVersions(left: GoVersionParts, right: GoVersionParts): -1 | 0 | 1 {
  return (
    compareDecimal(left.major, right.major) ||
    compareDecimal(left.minor, right.minor) ||
    compareDecimal(left.patch, right.patch) ||
    compareText(left.kind, right.kind) ||
    compareDecimal(left.prerelease, right.prerelease)
  )
}

function compareDecimal(left: string, right: string): -1 | 0 | 1 {
  // Valid numbers have no leading zeros. An empty component sorts before zero.
  if (left.length !== right.length) return left.length < right.length ? -1 : 1
  return compareText(left, right)
}

function compareText(left: string, right: string): -1 | 0 | 1 {
  if (left === right) return 0
  return left < right ? -1 : 1
}
