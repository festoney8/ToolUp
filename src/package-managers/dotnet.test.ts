import { it, expect } from 'vitest'
import { fixtures, replay } from '../../tests/replay'
import { defaultConfig } from '../config'
import { dotnet } from './dotnet'
import { version } from '../versions'

it.each(fixtures('dotnet'))('$version $scenario', async (f) => {
  const ctx = replay(f)
  const manager = dotnet(ctx)
  const env = await manager.probe()
  expect(env.supported).toBe(!['unsupported-version', 'unavailable'].includes(f.scenario))
  if (f.scenario === 'multi-command') {
    expect(
      (await manager.update({ name: 'ToolUp.Demo', current: version('nuget', '1')!, latest: version('nuget', '2')! }))
        .success,
    ).toBe(false)
    expect(await manager.list()).toEqual([])
  } else if (env.supported) {
    const list = await manager.list()
    expect(list.map((p) => p.name)).toEqual(f.scenario === 'empty' ? [] : ['dotnet-ef'])
    const updates = await manager.checkUpdates(list)
    expect(updates.map((p) => p.latest.raw)).toEqual(['empty', 'up-to-date'].includes(f.scenario) ? [] : ['11.0.1'])
    if (ctx.next() === 'update') {
      const success = f.version.startsWith('10.')
      expect((await manager.update(updates[0]!)).success).toBe(success)
      expect((await manager.list())[0]!.current.raw).toBe(success ? '11.0.1' : '8.0.0')
    }
  }
  ctx.done()
})

it('merges case-insensitive package IDs, ignoring unrelated packages and source errors', async () => {
  const ctx = replay({ manager: 'dotnet', version: '10.0.404', scenario: 'multi-source' })
  const manager = dotnet({
    ...ctx,
    run: async (file, args, opts) => {
      const result = await ctx.run(file, args, opts)
      if (args[1] === 'search' && args.includes('--exact-match'))
        result.stdout = JSON.stringify({
          searchResult: [
            { packages: [], problems: [{ text: 'offline' }] },
            {
              packages: [
                { id: 'DotNet-EF', version: '8.0.1' },
                { id: 'other', version: '15.0.0' },
              ],
            },
            {
              packages: [
                { id: 'dotnet-EF', latestVersion: '8.0.2' },
                { id: 'dotnet-ef', version: '8.0.1' },
              ],
            },
          ],
        })
      return result
    },
  })
  await manager.probe()
  const list = await manager.list()
  expect(list[0]?.id).toBe('dotnet-ef')
  expect((await manager.checkUpdates(list)).map((pkg) => pkg.latest.raw)).toEqual(['8.0.2'])
  ctx.done()
})

function tool(name: string) {
  return { name, current: version('nuget', '1.0.0')! }
}

it('keeps updates before and after failed searches', async () => {
  const manager = dotnet({
    config: defaultConfig(),
    run: async (_, args) => {
      const id = args[2]
      if (id === 'timeout') throw new Error('timed out')
      if (id === 'invalid') return { exitCode: 0, stderr: '', stdout: 'invalid JSON' }
      const stdout = JSON.stringify({ searchResult: [{ packages: [{ id, version: '2.0.0' }] }] })
      return { exitCode: 0, stderr: '', stdout }
    },
  })
  const updates = await manager.checkUpdates(['first', 'timeout', 'invalid', 'last'].map(tool))
  expect(updates.map((item) => item.name)).toEqual(['first', 'last'])
})

it('counts an empty search as a success and aggregates errors only if every search fails', async () => {
  const manager = dotnet({
    config: defaultConfig(),
    run: async (_, args) =>
      args[2] === 'empty'
        ? { exitCode: 0, stderr: '', stdout: '{"searchResult":[]}' }
        : { exitCode: 1, stderr: `failed ${args[2]}`, stdout: '' },
  })
  expect(await manager.checkUpdates([tool('first'), tool('empty')])).toEqual([])
  await expect(manager.checkUpdates([tool('first'), tool('last')])).rejects.toMatchObject({
    name: 'AggregateError',
    errors: [new Error('failed first'), new Error('failed last')],
  })
})

it('propagates cancellation during the last search', async () => {
  const controller = new AbortController()
  const manager = dotnet({
    config: defaultConfig(),
    signal: controller.signal,
    run: async () => {
      controller.abort()
      throw new Error('command stopped')
    },
  })
  await expect(manager.checkUpdates([tool('last')])).rejects.toBe(controller.signal.reason)
})
