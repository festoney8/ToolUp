import { it, expect } from 'vitest'
import { fixtures, replay } from '../../tests/replay'
import { pnpm } from './pnpm'

it.each(fixtures('pnpm'))('$version $scenario', async (f) => {
  const ctx = replay(f)
  const manager = pnpm(ctx, false)
  const env = await manager.probe()
  expect(env.supported).toBe(!['unsupported-version', 'unavailable'].includes(f.scenario))
  if (env.supported) {
    const list = await manager.list()
    if (f.scenario === 'mixed') expect(list.map((p) => p.name)).toEqual(['@types/ms', 'local-tool', 'semver'])
    const updates = await manager.checkUpdates(list)
    expect(updates.map((p) => p.name)).toEqual(
      f.scenario === 'mixed'
        ? ['@types/ms', 'semver']
        : ['empty', 'up-to-date'].includes(f.scenario)
          ? []
          : [f.scenario === 'builds' ? 'esbuild' : 'semver'],
    )
    if (ctx.next() === 'update') {
      expect(await manager.update(updates[0]!)).toEqual({ success: true, manual: f.scenario === 'builds' })
      expect((await manager.list())[0]!.current.raw).toBe(
        ctx.config.pnpm.ignoreVersionRange ? updates[0]!.latest.raw : '6.3.1',
      )
    }
  }
  ctx.done()
})

it.each(['linux', 'darwin', 'win32'] as const)('checks elevated pnpm 12 on %s', async (platform) => {
  const ctx = replay({ manager: 'pnpm', version: '12.0.0', scenario: 'basic' })
  expect((await pnpm(ctx, true, platform).probe()).supported).toBe(platform === 'win32')
})

it('ignores outdated entries from a different installed version and malformed targets', async () => {
  const ctx = replay({ manager: 'pnpm', version: '12.21.0', scenario: 'mixed' })
  const manager = pnpm(
    {
      ...ctx,
      run: async (file, args, opts) => {
        const result = await ctx.run(file, args, opts)
        if (args[0] === 'outdated')
          result.stdout =
            'notice\n' +
            JSON.stringify(
              {
                semver: { current: '6.3.2', latest: '8.0.0' },
                '@types/ms': { current: '0.7.34', latest: 'bad' },
              },
              null,
              2,
            ) +
            '\nnotice'
        return result
      },
    },
    false,
  )
  await manager.probe()
  expect(await manager.checkUpdates(await manager.list())).toEqual([])
  ctx.done()
})
