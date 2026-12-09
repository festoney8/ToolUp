import { expectTypeOf, it } from 'vitest'
import type { Version } from '../versions/index.ts'
import type { Package, PackageManager, ProbeResult, UpdateCandidate } from './index.ts'

it('types the Go toolchain probe separately from Go module versions', () => {
  expectTypeOf<ProbeResult<'go'>['version']>().toEqualTypeOf<Version<'go'> | undefined>()
  expectTypeOf<Extract<ProbeResult<'go'>, { supported: true }>['version']>().toEqualTypeOf<Version<'go'>>()
  expectTypeOf<Package<'go'>['current']>().toEqualTypeOf<Version<'semver'>>()
  expectTypeOf<Package<'go'>>().toExtend<{ readonly modulePath: string; readonly mainPackagePath: string }>()
})

it('ties proposed versions to their package manager even in a mixed candidate list', () => {
  expectTypeOf<{ package: Package<'go'>; latest: Version<'go'> }>().not.toExtend<UpdateCandidate>()
  expectTypeOf<{ package: Package<'dotnet'>; latest: Version<'nuget'> }>().toExtend<UpdateCandidate>()
})

it('accepts only packages and updates for the concrete manager', () => {
  expectTypeOf<Package<'pip'>[]>().not.toExtend<Parameters<PackageManager<'go'>['checkUpdates']>[0]>()
  expectTypeOf<UpdateCandidate<'npm'>>().not.toExtend<Parameters<PackageManager<'bun'>['update']>[0]>()
})
