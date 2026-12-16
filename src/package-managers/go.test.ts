import { it, expect } from 'vitest'
import { fixtures, replay } from '../../tests/replay'
import { go } from './go'
import { version } from '../versions'
import type { Run } from '../process'

it.each(fixtures('go'))('$version $scenario', async (f) => {
  const ctx = replay(f)
  const auto = ctx.config.go.autoToolchain
  ctx.config.go.autoToolchain = false
  const run: Run = (file, args, options) =>
    ctx.run(
      file,
      args.map((s) => s.replaceAll('\\', '/').replace(/^.*\/gopath\/bin\//, '${ROOT}/gopath/bin/')),
      options,
    )
  const manager = go({ ...ctx, run }, async (dir) =>
    dir.replaceAll('\\', '/').endsWith('/gopath/bin') ? ctx.files : [],
  )
  const env = await manager.probe()
  expect(env.supported).toBe(!['unsupported-version', 'unavailable'].includes(f.scenario))
  if (env.supported) {
    const list = await manager.list()
    ctx.config.go.autoToolchain = auto
    if (f.scenario === 'build-tags') {
      const module = 'github.com/golang-migrate/migrate/v4'
      const migrate = { name: module + '/cmd/migrate', module, tags: 'postgres' }
      expect(list).toMatchObject([{ ...migrate, current: { raw: 'v4.19.0' } }])
      const updates = await manager.checkUpdates(list)
      expect(updates).toMatchObject([{ ...migrate, latest: { raw: 'v4.20.1' } }])
      expect((await manager.update(updates[0]!)).success).toBe(true)
      expect(await manager.list()).toMatchObject([{ ...migrate, current: { raw: 'v4.20.1' } }])
      return ctx.done()
    }
    const stringer = f.scenario.startsWith('toolchain')
    expect(list.map((p) => p.name)).toEqual(
      f.scenario === 'empty' ? [] : [stringer ? 'golang.org/x/tools/cmd/stringer' : 'golang.org/x/example/hello'],
    )
    const updates = await manager.checkUpdates(list)
    const blocked =
      ['1.18', '1.20.14', '1.21.0'].includes(f.version) ||
      ['toolchain-local', 'empty', 'up-to-date'].includes(f.scenario)
    const target = stringer ? 'v0.54.0' : 'v0.0.0-20250915201037-7f05d217867b'
    expect(updates.map((p) => p.latest.raw)).toEqual(blocked ? [] : [target])
    if (ctx.next() === 'update') {
      // Historical captures include an independent install even when GoVersion excludes the target.
      const candidate = updates[0] ?? { ...list[0]!, latest: version('semver', target)! }
      expect((await manager.update(candidate)).success).toBe(true)
      expect((await manager.list())[0]!.current.raw).toBe(target)
    }
  }
  ctx.done()
})

it('reports failed module queries separately from incompatible versions', async () => {
  const ctx = replay({ manager: 'go', version: '1.24.0', scenario: 'basic' })
  const manager = go({
    ...ctx,
    run: async (file, args, opts) => {
      if (args[0] === 'list') throw new Error('offline')
      return ctx.run(file, args, opts)
    },
  })
  await manager.probe()
  await expect(
    manager.checkUpdates([{ name: 'example.org/a', module: 'example.org/a', current: version('semver', 'v1.0.0')! }]),
  ).rejects.toThrow()
})
