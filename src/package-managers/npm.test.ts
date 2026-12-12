import { it, expect } from 'vitest'
import { fixtures, replay } from '../../tests/replay'
import { npm } from './npm'

it.each(fixtures('npm'))('$version $scenario', async (f) => {
  const ctx = replay(f)
  const manager = npm(ctx)
  const env = await manager.probe()
  expect(env.supported).toBe(!['unsupported-version', 'unavailable'].includes(f.scenario))
  if (f.scenario === 'missing-prefix') {
    await expect(manager.list()).rejects.toThrow()
    await expect(manager.checkUpdates([])).rejects.toThrow()
  } else if (env.supported) {
    const list = await manager.list()
    if (f.scenario === 'problems') expect(list.map((p) => p.name)).toEqual(['broken', 'semver'])
    if (f.scenario === 'mixed') expect(list.map((p) => p.name)).toEqual(['@types/ms', 'my-zod', 'semver'])
    if (f.scenario === 'query-failed') await expect(manager.checkUpdates(list)).rejects.toThrow()
    else {
      const updates = await manager.checkUpdates(list)
      const scripts = f.scenario.startsWith('scripts')
      expect(updates.map((p) => p.name)).toEqual(
        f.scenario === 'mixed'
          ? ['@types/ms', 'semver']
          : ['empty', 'up-to-date'].includes(f.scenario)
            ? []
            : [scripts ? 'esbuild' : 'semver'],
      )
      if (ctx.next() === 'update') {
        expect(updates[0]!.latest.raw).toBe(scripts ? '0.28.2' : '7.8.6')
        expect(await manager.update(updates[0]!)).toEqual({
          success: f.scenario !== 'update-failed',
          manual: f.scenario === 'scripts-disabled',
        })
        expect((await manager.list())[0]!.current.raw).toBe(
          f.scenario === 'update-failed' ? '6.3.1' : updates[0]!.latest.raw,
        )
      }
    }
  }
  ctx.done()
})

it('skips problem entries and treats npm error output as a failed install even on exit zero', async () => {
  const ctx = replay({ manager: 'npm', version: '12.2.0', scenario: 'basic' })
  const manager = npm({
    ...ctx,
    run: async (file, args, opts) => {
      const result = await ctx.run(file, args, opts)
      if (args[0] === 'ls')
        result.stdout = JSON.stringify({
          dependencies: {
            ...JSON.parse(result.stdout).dependencies,
            broken: { version: '1.0.0', problems: ['invalid'] },
          },
        })
      if (args[0] === 'update') result.stderr += 'npm error install failed'
      return result
    },
  })
  await manager.probe()
  const list = await manager.list()
  expect(list.map((pkg) => pkg.name)).toEqual(['semver'])
  const [candidate] = await manager.checkUpdates(list)
  expect((await manager.update(candidate!)).success).toBe(false)
  await manager.list()
  ctx.done()
})
