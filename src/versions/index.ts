import semver from 'semver'
import * as pep440 from '@renovatebot/pep440'
import * as go from './go'
import * as nuget from './nuget'

const schemes = { semver, pep440, go, nuget }

export type Scheme = keyof typeof schemes

export interface Version<S extends Scheme = Scheme> {
  readonly scheme: S
  readonly raw: string
  compareTo(other: Version<S>): number
}

export function version<S extends Scheme>(scheme: S, raw: unknown): Version<S> | undefined {
  const parser = schemes[scheme]
  if (typeof raw !== 'string' || !parser.valid(raw)) return
  return {
    scheme,
    raw,
    compareTo(other) {
      if (other.scheme !== scheme) throw new TypeError('Incompatible version schemes')
      return parser.compare(raw, other.raw)
    },
  }
}
