import { it, expect } from 'vitest'
import { fixtures, replay } from '../../tests/replay'
import { bun } from './bun'

it.each(fixtures('bun'))('$version $scenario', async (f) => {
  const ctx = replay(f)
  const manager = bun(ctx)
  const env = await manager.probe()
  expect(env.supported).toBe(!['unsupported-version', 'unavailable'].includes(f.scenario))
  if (env.supported) {
    const list = await manager.list()
    if (f.scenario === 'mixed') expect(list.map((p) => p.name)).toEqual(['@types/ms', 'my-zod', 'semver'])
    const updates = await manager.checkUpdates(list)
    expect(updates.map((p) => p.name)).toEqual(
      f.scenario === 'mixed'
        ? ['@types/ms', 'semver']
        : ['empty', 'up-to-date'].includes(f.scenario)
          ? []
          : [f.scenario === 'basic' ? 'semver' : 'esbuild'],
    )
    if (ctx.next() === 'update') {
      expect(await manager.update(updates[0]!)).toEqual({ success: true, manual: false })
      expect((await manager.list())[0]!.current.raw).toBe(
        ctx.config.bun.ignoreVersionRange ? updates[0]!.latest.raw : list[0]!.current.raw,
      )
    }
  }
  ctx.done()
})

it('handles Unicode tables and warns about blocked scripts on either stream', async () => {
  const ctx = replay({ manager: 'bun', version: '1.4.5', scenario: 'basic' })
  const manager = bun({
    ...ctx,
    run: async (file, args, opts) => {
      const result = await ctx.run(file, args, opts)
      if (args[0] === 'outdated') result.stdout = result.stdout.replaceAll('|', '│')
      if (args[0] === 'update') result.stderr += 'Blocked 1 postinstall'
      return result
    },
  })
  await manager.probe()
  const [candidate] = await manager.checkUpdates(await manager.list())
  expect(await manager.update(candidate!)).toEqual({ success: true, manual: true })
  await manager.list()
  ctx.done()
})
