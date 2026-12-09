import { describe, expect, it } from 'vitest'
import { compareNugetVersions, parseNugetVersion } from './nuget-version'

describe('NuGet versions', () => {
  it.each([
    'v1.2.3',
    '[1.2.3]',
    '1..3',
    '1.2.3.',
    '1.2.3.4.5',
    '1.2.3.2147483648',
    '1.2.3-alpha.01',
    '1.2.3-rc_1',
    '1.2.3-rc +meta',
    '1.2.3+meta..data',
    '1.2.3+',
    '1.2.3\uFEFF',
  ])('rejects %j', (raw) => {
    expect(parseNugetVersion(raw)).toBeUndefined()
  })

  it.each([
    ['1', '1.0.0.0', 0],
    [' 01 . 002 . 03 -RC+007\u0085', '1.2.3-rc+other', 0],
    ['1.2.3.1-alpha', '1.2.3', 1],
    ['10.0.100-preview.6.25358.103', '10.0.100-preview.10.1.1', -1],
    ['10.0.100-preview.6.25358.103', '10.0.100', -1],
    ['1.2.3-alpha', '1.2.3-alpha.1', -1],
    ['1.2.3-1', '1.2.3-alpha', -1],
    ['1.2.3-2147483648', '1.2.3-10', 1],
    ['1.2.3-2147483648', '1.2.3-9999999999', -1],
    ['1.2.3--1', '1.2.3-0', -1],
  ])('compares %s and %s as %i', (left, right, expected) => {
    const parsedLeft = parseNugetVersion(left)
    const parsedRight = parseNugetVersion(right)
    expect.assert(parsedLeft !== undefined && parsedRight !== undefined)
    expect(compareNugetVersions(parsedLeft, parsedRight)).toBe(expected)
  })
})
