import { describe, expect, it } from 'vitest'
import { compareGoVersions, parseGoVersion } from './go-version'

describe('Go toolchain versions', () => {
  it.each(['1.27.4', 'devel go1.27-abc', 'go01.27.4', 'go1.27rc01', 'go1.27.0rc1', 'go1.27+auto', 'go1.27.4\n'])(
    'rejects %j',
    (raw) => {
      expect(parseGoVersion(raw)).toBeUndefined()
    },
  )

  it.each([
    ['go1', 'go1.0.0', 0],
    ['go1.20', 'go1.20.0', 0],
    ['go1.20rc1', 'go1.20', -1],
    ['go1.21', 'go1.21rc1', -1],
    ['go1.21rc1', 'go1.21.0', -1],
    ['go1.27beta2', 'go1.27rc1', -1],
    ['go1.27rc', 'go1.27rc0', -1],
    ['go1.27.4-custom', 'go1.27.4-X:fieldtrack', 0],
    ['go1.28-devel_abc Mon Jun 2 UTC 2025', 'go1.28', 0],
    ['go1.99999999999999998', 'go1.99999999999999999', -1],
  ])('compares %s and %s as %i', (left, right, expected) => {
    const parsedLeft = parseGoVersion(left)
    const parsedRight = parseGoVersion(right)
    expect.assert(parsedLeft !== undefined && parsedRight !== undefined)
    expect(compareGoVersions(parsedLeft, parsedRight)).toBe(expected)
  })
})
