import { compare as comparePep440, valid as validPep440 } from '@renovatebot/pep440'
import semver from 'semver'
import { compareGoVersions, parseGoVersion } from './go-version'
import { compareNugetVersions, parseNugetVersion } from './nuget-version'

const parsed = Symbol('parsed version')

interface ParsedByScheme {
  semver: NonNullable<ReturnType<typeof semver.parse>>
  pep440: string
  go: NonNullable<ReturnType<typeof parseGoVersion>>
  nuget: NonNullable<ReturnType<typeof parseNugetVersion>>
}

export type VersionScheme = keyof ParsedByScheme

export type Version<S extends VersionScheme = VersionScheme> = {
  [Scheme in S]: {
    readonly scheme: Scheme
    readonly raw: string
    readonly [parsed]: ParsedByScheme[Scheme]
  }
}[S]

type VersionPair = {
  [Scheme in VersionScheme]: [left: Version<Scheme>, right: Version<Scheme>]
}[VersionScheme]

export function parseVersion<S extends VersionScheme>(scheme: S, raw: string): Version<S> | undefined
export function parseVersion(scheme: VersionScheme, raw: string): Version | undefined {
  switch (scheme) {
    case 'semver': {
      const version = semver.parse(raw)
      return version ? { scheme, raw, [parsed]: version } : undefined
    }
    case 'pep440': {
      const version = validPep440(raw)
      return version === null ? undefined : { scheme, raw, [parsed]: version }
    }
    case 'go': {
      const version = parseGoVersion(raw)
      return version ? { scheme, raw, [parsed]: version } : undefined
    }
    case 'nuget': {
      const version = parseNugetVersion(raw)
      return version ? { scheme, raw, [parsed]: version } : undefined
    }
  }
}

export function compareVersions(...[left, right]: VersionPair): -1 | 0 | 1 {
  if (left.scheme === 'semver' && right.scheme === 'semver') {
    return left[parsed].compare(right[parsed])
  }
  if (left.scheme === 'pep440' && right.scheme === 'pep440') {
    const order = comparePep440(left[parsed], right[parsed])
    return order < 0 ? -1 : order > 0 ? 1 : 0
  }
  if (left.scheme === 'go' && right.scheme === 'go') {
    return compareGoVersions(left[parsed], right[parsed])
  }
  if (left.scheme === 'nuget' && right.scheme === 'nuget') {
    return compareNugetVersions(left[parsed], right[parsed])
  }
  throw new TypeError('Cannot compare versions from different schemes')
}
