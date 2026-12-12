import { expect, it } from 'vitest'
import { version } from './index'
import * as go from './go'
import * as nuget from './nuget'

it.each(['go1', 'go1.18', 'go1.27.4-X:fieldtrack', 'go1.26rc', 'go1.100000000000000000000000'])('accepts %s', (v) =>
  expect(go.valid(v)).toBe(true),
)

it.each(['1.26', 'go01.2', 'go1.01', 'go1.21.0rc1', 'go1.21rc01', 'go1rc', 'go1.2.'])('rejects %s', (v) =>
  expect(go.valid(v)).toBe(false),
)

it('orders Go language versions, prereleases and custom builds', () => {
  expect(go.compare('go1.20', 'go1.20.0-custom')).toBe(0)
  const ordered = [
    'bad',
    'go1.20rc1',
    'go1.20',
    'go1.21',
    'go1.21beta2',
    'go1.21rc1',
    'go1.21rc10',
    'go1.21.0',
    'go1.99999999999999999999',
  ]
  expect(ordered.toReversed().sort(go.compare)).toEqual(ordered)
})

it.each(['1', ' 01.2.03.0 ', '1.2.3-rc.2+001', '1.0-preview.6.25358.103'])('accepts NuGet %s', (v) =>
  expect(nuget.valid(v)).toBe(true),
)

it.each(['v1.2', '1..3', '1.2.3.4.5', '1.0-01', '1.0-alpha..a', '2147483648', '2+'])('rejects NuGet %s', (v) =>
  expect(nuget.valid(v)).toBe(false),
)

it('orders NuGet revision and release labels', () => {
  expect(nuget.compare('01.2-RC.1+x', '1.2.0.0-rc.1')).toBe(0)
  const ordered = ['1-1', '1-alpha', '1-alpha.2', '1-alpha.11', '1', '1.0.0.1']
  expect(ordered.toReversed().sort(nuget.compare)).toEqual(ordered)
})

it('uses the correct scheme and keeps the original spelling', () => {
  expect(version('semver', 'v1.0.0')?.raw).toBe('v1.0.0')
  expect(version('semver', '1.0')).toBeUndefined()
  expect(version('pep440', '1!1.0')?.compareTo(version('pep440', '2.0')!)).toBeGreaterThan(0)
})
