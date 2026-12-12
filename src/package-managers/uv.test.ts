import { it, expect } from 'vitest'
import { fixtures, replay } from '../../tests/replay'
import { uv } from './uv'

it.each(fixtures('uv'))('$version $scenario', async (f) => {
  const ctx = replay(f)
  const manager = uv(ctx)
  const env = await manager.probe()
  expect(env.supported).toBe(!['unsupported-version', 'unavailable'].includes(f.scenario))
  if (env.supported) {
    const list = await manager.list()
    expect(list.map((p) => p.name)).toEqual(f.scenario === 'empty' ? [] : ['pygments'])
    const updates = await manager.checkUpdates(list)
    expect(updates.map((p) => p.latest.raw)).toEqual(['empty', 'up-to-date'].includes(f.scenario) ? [] : ['2.21.0'])
    if (ctx.next() === 'update') {
      expect((await manager.update(updates[0]!)).success).toBe(true)
      const reached = ctx.config.uv.ignoreVersionRange || f.scenario === 'unconstrained'
      expect((await manager.list())[0]!.current.raw).toBe(reached ? '2.21.0' : list[0]!.current.raw)
    }
  }
  ctx.done()
})

it('excludes manager packages and invalid specifiers', async () => {
  const ctx = replay({ manager: 'uv', version: '0.13.8', scenario: 'empty' })
  const manager = uv({
    ...ctx,
    run: async () => ({
      stdout: 'pip v23.0\npipx v1.19.2\nuv v1.0\ninvalid v1.0 [required: nonsense]\ndemo v2.0 [required: >=1]',
      stderr: '',
      exitCode: 0,
    }),
  })
  expect((await manager.list()).map((pkg) => pkg.name)).toEqual(['demo'])
})
