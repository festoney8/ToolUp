interface NugetVersionParts {
  readonly core: readonly [major: number, minor: number, patch: number, revision: number]
  readonly prerelease: readonly string[]
}

const int32Max = 2_147_483_647
const int32Min = -2_147_483_648
// Match .NET Char.IsWhiteSpace, including U+0085 and excluding U+FEFF.
const whitespace = '[\\p{Z}\\u0009-\\u000D\\u0085]'
const trimWhitespace = new RegExp('^' + whitespace + '+|' + whitespace + '+$', 'gu')
const identifier = '[0-9A-Za-z-]+'
const identifiers = identifier + '(?:\\.' + identifier + ')*'
const core = '[0-9]+(?:' + whitespace + '*\\.' + whitespace + '*[0-9]+){0,3}'
const nugetVersionPattern = new RegExp(
  '^(' + core + ')' + whitespace + '*(?:-(' + identifiers + '))?(?:\\+' + identifiers + ')?$',
  'u',
)

// Follow NuGetVersion.TryParse and VersionComparer.Default from NuGet.Versioning.
// https://github.com/NuGet/NuGet.Client/tree/dev/src/NuGet.Core/NuGet.Versioning
export function parseNugetVersion(raw: string): NugetVersionParts | undefined {
  const match = nugetVersionPattern.exec(raw.replace(trimWhitespace, ''))
  if (!match) return undefined

  const [, version = '', release] = match
  const parts = version.split('.').map((part) => Number(part.replace(trimWhitespace, '')))
  if (parts.some((part) => part > int32Max)) return undefined

  const prerelease = release?.toLowerCase().split('.') ?? []
  if (prerelease.some((label) => /^0[0-9]+$/.test(label))) return undefined

  const [major = 0, minor = 0, patch = 0, revision = 0] = parts
  return { core: [major, minor, patch, revision], prerelease }
}

export function compareNugetVersions(left: NugetVersionParts, right: NugetVersionParts): -1 | 0 | 1 {
  for (const [index, part] of left.core.entries()) {
    const other = right.core[index] ?? 0
    if (part !== other) return part < other ? -1 : 1
  }

  if (left.prerelease.length === 0) return right.prerelease.length === 0 ? 0 : 1
  if (right.prerelease.length === 0) return -1

  for (const [index, label] of left.prerelease.entries()) {
    const other = right.prerelease[index]
    if (other === undefined) return 1
    const order = compareLabels(label, other)
    if (order !== 0) return order
  }
  return left.prerelease.length === right.prerelease.length ? 0 : -1
}

function compareLabels(left: string, right: string): -1 | 0 | 1 {
  const leftNumber = parseInt32(left)
  const rightNumber = parseInt32(right)
  if (leftNumber !== undefined && rightNumber !== undefined) {
    if (leftNumber === rightNumber) return 0
    return leftNumber < rightNumber ? -1 : 1
  }
  if (leftNumber !== undefined) return -1
  if (rightNumber !== undefined) return 1
  if (left === right) return 0
  return left < right ? -1 : 1
}

function parseInt32(label: string): number | undefined {
  // NuGet orders any label outside signed Int32 as text.
  if (!/^-?[0-9]+$/.test(label)) return undefined
  const value = Number(label)
  return value >= int32Min && value <= int32Max ? value : undefined
}
