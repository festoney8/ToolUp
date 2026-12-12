import { expect, it, vi } from 'vitest'
import { defaultConfig } from '../config'
import { version } from '../versions'
import { workflow } from './workflow'
import { managers } from '../package-managers'
import type { Manager } from '../package-managers/types'
import { replay } from '../../tests/replay'

const current = version('semver', '1.0.0')!,
  latest = version('semver', '2.0.0')!

function fake(name: string): Manager {
  return {
    name,

    async probe() {
      return { supported: true, version: current }
    },

    async list() {
      return [
        { name: 'z', current },
        { name: 'a', current },
      ]
    },

    async checkUpdates(list) {
      return list.map((pkg) => ({ ...pkg, latest }))
    },

    async update() {
      return { success: true }
    },
  }
}

it('limits query concurrency, isolates scan and check failures and preserves manager order', async () => {
  let active = 0,
    peak = 0
  const all = Array.from({ length: 9 }, (_, i) => fake(String(i)))
  for (const manager of all)
    manager.probe = async () => {
      peak = Math.max(peak, ++active)
      await Promise.resolve()
      active--
      return { supported: true }
    }
  all[0]!.list = async () => {
    throw new Error('no list')
  }
  all[1]!.checkUpdates = async () => {
    throw new Error('no updates')
  }
  const flow = workflow({ config: defaultConfig() })
  const scans = await flow.scan(all)
  expect(peak).toBe(4)
  expect(scans[0]?.status).toBe('failed')
  const progress = vi.fn()
  const checks = await flow.check(scans.slice(1), progress)
  expect(progress).toHaveBeenCalledTimes(8)
  expect(checks[0]?.status).toBe('failed')
  expect(checks[1]?.candidates.map((c) => c.name)).toEqual(['a', 'z'])
})

it('continues sequentially, rechecks once including failures and retains actual versions', async () => {
  const manager = fake('first'),
    other = fake('second')
  const flow = workflow({ config: defaultConfig() })
  const checks = await flow.check(await flow.scan([manager, other]))
  const calls: string[] = []
  manager.update = async (pkg) => {
    calls.push(pkg.name)
    if (pkg.name === 'a') throw new Error('failed')
    return { success: true, manual: true }
  }
  other.update = async (pkg) => {
    calls.push('other' + pkg.name)
    return { success: false }
  }
  const list = vi.fn(manager.list)
  manager.list = list
  other.list = vi.fn(async () => {
    throw new Error('gone')
  })
  const result = await flow.upgrade(checks.flatMap((c) => c.candidates).reverse())
  expect(calls).toEqual(['a', 'z', 'othera', 'otherz'])
  expect(list).toHaveBeenCalledTimes(1)
  expect(other.list).toHaveBeenCalledTimes(1)
  expect(result.rows.map((row) => row.current?.raw)).toEqual(['1.0.0', '1.0.0', undefined, undefined])
  expect(result.summary).toEqual({ success: 1, failed: 3, manual: 1, belowTarget: 1 })
})

it('keeps externally managed pip visible but skips its query by default', async () => {
  const pip = fake('pip')
  pip.probe = async () => ({ supported: true, managed: true })
  pip.checkUpdates = vi.fn()
  const flow = workflow({ config: defaultConfig() })
  const scans = await flow.scan([pip])
  expect(scans[0]?.packages).toHaveLength(2)
  expect((await flow.check(scans))[0]?.status).toBe('skipped')
  expect(pip.checkUpdates).not.toHaveBeenCalled()
})

it('runs a complete fixture through the registered interface with settings changed after scanning', async () => {
  const ctx = replay({ manager: 'npm', version: '12.2.0', scenario: 'scripts-enabled' })
  ctx.config.npm.allowLifecycleScripts = false
  const all = managers(ctx)
  expect(all.map((m) => m.name)).toEqual(['npm', 'pnpm', 'bun', 'pip', 'pipx', 'uv', 'go', 'cargo', 'dotnet'])
  const flow = workflow(ctx)
  const scans = await flow.scan([all[0]!])
  ctx.config.npm.allowLifecycleScripts = true
  const [check] = await flow.check(scans)
  const report = await flow.upgrade(check!.candidates)
  expect(report.rows[0]?.current?.raw).toBe('0.28.2')
  expect(report.summary).toEqual({ success: 1, failed: 0, manual: 0, belowTarget: 0 })
  ctx.done()
})

it('stops scheduling when cancelled', async () => {
  const controller = new AbortController()
  const flow = workflow({ config: defaultConfig(), signal: controller.signal })
  const manager = fake('test')
  const [check] = await flow.check(await flow.scan([manager]))
  manager.update = vi.fn(async () => {
    controller.abort()
    return { success: true }
  })
  await expect(flow.upgrade(check!.candidates)).rejects.toThrow()
  expect(manager.update).toHaveBeenCalledTimes(1)
})

it('matches a rechecked package by its stable ID when its spelling changes', async () => {
  const manager = fake('dotnet')
  manager.list = async () => [{ id: 'demo', name: 'Demo', current }]
  const flow = workflow({ config: defaultConfig() })
  const [check] = await flow.check(await flow.scan([manager]))
  manager.list = async () => [{ id: 'demo', name: 'DEMO', current: latest }]
  const result = await flow.upgrade(check!.candidates)
  expect(result.rows[0]?.current).toBe(latest)
})
