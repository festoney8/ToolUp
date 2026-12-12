import { it, expect } from 'vitest'
import { fixtures, replay } from '../../tests/replay'
import { pip } from './pip'
import type { Run } from '../process'
import { version } from '../versions'

it.each(fixtures('pip'))('$version $scenario', async (f) => {
  const ctx = replay(f)
  // Older captures predate the user-site query. Only managed-break installed into the user site.
  const run: Run = (file, args, options) => {
    if (args.includes('--user') && args.includes('list')) {
      expect(args).toEqual(['-m', 'pip', 'list', '--user', '--format', 'json'])
      return Promise.resolve({
        exitCode: 0,
        stdout: f.scenario === 'managed-break' ? '[{"name":"PyFlakes"}]' : '[]',
        stderr: '',
      })
    }
    return ctx.run(file, args, options)
  }
  const manager = pip({ ...ctx, run }, 'linux')
  const env = await manager.probe()
  expect(env.supported).toBe(!['unsupported-version', 'unavailable', 'no-pip', 'python-old'].includes(f.scenario))
  if (f.scenario === 'managed-skip') {
    expect(env.managed).toBe(true)
    expect(await manager.checkUpdates([])).toEqual([])
  } else if (env.supported) {
    const list = await manager.list()
    if (f.scenario === 'managed-break') expect(list[0]!.user).toBe(true)
    const updates = await manager.checkUpdates(list)
    const old = ['20.1', '22.3.1', '23.0'].includes(f.version)
    expect(updates.map((p) => p.name).sort()).toEqual(
      f.scenario === 'mixed'
        ? ['Pygments', 'flake8', 'pycodestyle', 'pyflakes']
        : old || ['up-to-date', 'empty'].includes(f.scenario)
          ? []
          : ['pyflakes'],
    )
    if (ctx.next() === 'update') {
      // These older Python environments only reported pip itself as outdated.
      const candidate = old ? { ...list[0]!, latest: version('pep440', '4.1.0')! } : updates[0]!
      expect((await manager.update(candidate)).success).toBe(true)
      expect((await manager.list())[0]!.current.raw).toBe(old ? '3.2.0' : '4.1.0')
    }
  }
  ctx.done()
})

it('uses Windows python and normalizes editable and user-site names before matching', async () => {
  const ctx = replay({ manager: 'pip', version: '26.3', scenario: 'basic' })
  const responses = [
    'Python 3.13.5',
    'pip 26.3 from site-packages (python 3.13)',
    'False',
    '{"Demo_Tool":"1.0","skip.me":"2.0","uv":"1.0","PIP":"1.0"}',
    '[{"name":"demo-tool"}]',
    '[{"name":"Skip_Me"}]',
    'notice\n[{"name":"demo.tool","latest_version":"2.0"}]',
    '',
  ]
  const run: Run = async (file, args) => {
    expect(file).toBe('python')
    if (args.includes('install')) expect(args).toEqual(['-m', 'pip', 'install', '--user', '--upgrade', 'Demo_Tool'])
    return { exitCode: 0, stdout: responses.shift()!, stderr: '' }
  }
  const manager = pip({ ...ctx, run }, 'win32')
  await manager.probe()
  const list = await manager.list()
  expect(list.map((pkg) => pkg.id)).toEqual(['demo-tool'])
  const [candidate] = await manager.checkUpdates(list)
  expect((await manager.update(candidate!)).success).toBe(true)
  expect(responses).toHaveLength(0)
})
