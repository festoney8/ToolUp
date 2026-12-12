import { it, expect } from 'vitest'
import { fixtures, replay } from '../../tests/replay'
import { pipx } from './pipx'

it.each(fixtures('pipx'))('$version $scenario', async (f) => {
  const ctx = replay(f)
  const manager = pipx(ctx)
  const env = await manager.probe()
  expect(env.supported).toBe(!['unsupported-version', 'unavailable'].includes(f.scenario))
  if (env.supported) {
    const list = await manager.list()
    expect(list.map((p) => p.name)).toEqual(['empty', 'mixed'].includes(f.scenario) ? [] : ['cowsay'])
    const updates = await manager.checkUpdates(list)
    expect(updates.map((p) => p.latest.raw)).toEqual(['basic', 'update-failed'].includes(f.scenario) ? ['6.1'] : [])
    if (ctx.next() === 'update') {
      const failed = f.scenario === 'update-failed'
      const candidate = updates[0]!
      expect((await manager.update(failed ? { ...candidate, name: 'missing-tool' } : candidate)).success).toBe(!failed)
      expect((await manager.list())[0]!.current.raw).toBe(failed ? '5.0' : '6.1')
    }
  }
  ctx.done()
})
