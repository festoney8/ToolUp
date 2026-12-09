import { describe, expect, expectTypeOf, it } from 'vitest'
import { compareVersions, parseVersion } from './index.ts'
import type { Version } from './index.ts'

describe('parseVersion', () => {
  it.each([
    ['semver', 'v1.2.3+Build.01'],
    ['pep440', 'v1!2.0.RC1'],
    ['go', 'go1.27.4-X:fieldtrack'],
    ['nuget', ' 01.2.3.4-RC+Build.01 '],
  ] as const)('keeps the %s version text %j', (scheme, raw) => {
    expect(parseVersion(scheme, raw)).toMatchObject({ scheme, raw })
  })

  it.each([
    ['semver', '1.2'],
    ['pep440', '1.2-rc.1.extra'],
    ['go', '1.2.3'],
    ['nuget', 'v1.2.3'],
  ] as const)('returns undefined for invalid %s version %j', (scheme, raw) => {
    expect(parseVersion(scheme, raw)).toBeUndefined()
  })
})

describe('compareVersions', () => {
  it('compares SemVer prereleases and ignores build metadata', () => {
    const preview = parseVersion('semver', '1.2.3-rc.1')
    const release = parseVersion('semver', 'v1.2.3+original')
    const rebuild = parseVersion('semver', '1.2.3+rebuild')
    expect.assert(preview !== undefined && release !== undefined && rebuild !== undefined)
    expect(compareVersions(preview, release)).toBe(-1)
    expect(compareVersions(release, rebuild)).toBe(0)
  })

  it('normalizes PEP 440 ordering and respects epochs and local versions', () => {
    const epoch = parseVersion('pep440', '1!1.0')
    const publicVersion = parseVersion('pep440', '2.0')
    const local = parseVersion('pep440', '2.0+repo.1')
    const longRelease = parseVersion('pep440', '2.0.0.0.1')
    expect.assert(
      epoch !== undefined && publicVersion !== undefined && local !== undefined && longRelease !== undefined,
    )
    expect(compareVersions(epoch, publicVersion)).toBe(1)
    expect(compareVersions(publicVersion, local)).toBe(-1)
    expect(compareVersions(publicVersion, longRelease)).toBe(-1)
  })

  it('dispatches to Go toolchain and NuGet comparison', () => {
    const goLanguage = parseVersion('go', 'go1.21')
    const goRelease = parseVersion('go', 'go1.21.0')
    const nugetPreview = parseVersion('nuget', '8.0.200-preview.1')
    const nugetRelease = parseVersion('nuget', '8.0.200')
    expect.assert(goLanguage !== undefined && goRelease !== undefined)
    expect.assert(nugetPreview !== undefined && nugetRelease !== undefined)
    expect(compareVersions(goLanguage, goRelease)).toBe(-1)
    expect(compareVersions(nugetPreview, nugetRelease)).toBe(-1)
  })

  it('exposes a narrowed parse result and requires a same-scheme pair', () => {
    expectTypeOf(parseVersion('go', 'go1.21')).toEqualTypeOf<Version<'go'> | undefined>()
    expectTypeOf<[Version<'go'>, Version<'semver'>]>().not.toExtend<Parameters<typeof compareVersions>>()
  })

  it('rejects cross-scheme comparison at runtime', () => {
    const go = parseVersion('go', 'go1.21.0')
    const semver = parseVersion('semver', '1.21.0')
    expect.assert(go !== undefined && semver !== undefined)
    expect(() => Reflect.apply(compareVersions, undefined, [go, semver])).toThrow(TypeError)
  })
})
