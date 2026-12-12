import { it, expect } from 'vitest'
import { fixtures, replay } from '../../tests/replay'
import { cargo } from './cargo'
import { version } from '../versions'

it.each(fixtures('cargo'))('$version $scenario', async (f) => {
  const ctx = replay(f)
  const manager = cargo(ctx, ctx.request)
  const env = await manager.probe()
  expect(env.supported).toBe(!['unsupported-version', 'unavailable'].includes(f.scenario))
  if (f.scenario === 'index') {
    const list = ['a', 'rg', 'log', 'semver', 'toolup-missing-crate-202612'].map((name) => ({
      name,
      current: version('semver', '0.0.0')!,
    }))
    expect((await manager.checkUpdates(list)).map((p) => p.latest.raw)).toEqual(['0.1.1', '0.2.2', '0.4.35', '1.0.28'])
  } else if (env.supported) {
    expect(env.binstall).toBe(f.scenario === 'binstall')
    const list = await manager.list()
    const local = f.scenario === 'basic'
    expect(list.map((p) => p.name)).toEqual(f.scenario === 'empty' ? [] : [local ? 'toolup-fixture' : 'ripgrep'])
    const updates = local ? [{ ...list[0]!, latest: version('semver', '1.1.0')! }] : await manager.checkUpdates(list)
    expect(updates.map((p) => p.latest.raw)).toEqual(
      ['empty', 'up-to-date'].includes(f.scenario) ? [] : [local ? '1.1.0' : '16.0.0'],
    )
    if (ctx.next() === 'update') {
      expect((await manager.update(updates[0]!)).success).toBe(true)
      expect((await manager.list())[0]!.current.raw).toBe(updates[0]!.latest.raw)
    }
  }
  ctx.done()
})

it('filters the recorded sparse index using a lower compiler version', async () => {
  const ctx = replay({ manager: 'cargo', version: '1.100.1', scenario: 'index' })
  const manager = cargo(
    {
      ...ctx,
      run: async (file, args, opts) => {
        const result = await ctx.run(file, args, opts)
        return args[0] === '--version' ? { ...result, stdout: 'cargo 1.60.0' } : result
      },
    },
    ctx.request,
  )
  await manager.probe()
  const list = ['a', 'rg', 'log', 'semver', 'toolup-missing-crate-202612'].map((name) => ({
    name,
    current: version('semver', '0.0.0')!,
  }))
  const updates = await manager.checkUpdates(list)
  expect(updates.find((pkg) => pkg.name === 'semver')?.latest.raw).toBe('1.0.26')
  ctx.done()
})

it('reports a failed index check when all requests fail', async () => {
  const ctx = replay({ manager: 'cargo', version: '1.100.1', scenario: 'basic' })
  const manager = cargo(ctx, async () => new Response('', { status: 503 }))
  await manager.probe()
  await expect(manager.checkUpdates(await manager.list())).rejects.toThrow()
})
