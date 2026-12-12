import { PassThrough } from 'node:stream'
import { beforeEach, it, expect, vi } from 'vitest'
import { existsSync, readdirSync } from 'node:fs'
import { createProcesses } from './index'

const execa = vi.hoisted(() => vi.fn())
vi.mock('execa', () => ({ execa }))
beforeEach(() => {
  execa.mockReset()
})

it('isolates commands, retains nonzero results and cleans up', async () => {
  let cwd = ''
  execa.mockImplementationOnce((_file, _args, options) => {
    cwd = options.cwd
    expect(readdirSync(cwd)).toEqual([])
    expect(options).toMatchObject({ stdin: 'ignore', env: { VAR: '1' }, timeout: 123, reject: false })
    return Promise.resolve({ stdout: 'data', stderr: 'warning', exitCode: 1 })
  })
  const proc = createProcesses()
  await expect(proc.run('example', ['test'], { env: { VAR: '1' }, timeout: 123 })).resolves.toMatchObject({
    stdout: 'data',
    exitCode: 1,
  })
  expect(existsSync(cwd)).toBe(false)
  expect(proc.active).toBe(0)
})

it('cancels pending commands, waits for cleanup and rejects future work', async () => {
  const proc = createProcesses()
  execa.mockImplementationOnce(
    (_file, _args, options) =>
      new Promise((resolve) => {
        options.cancelSignal.addEventListener('abort', () => resolve({ isCanceled: true }))
      }),
  )
  const pending = expect(proc.run('example', [])).rejects.toThrow()
  await vi.waitFor(() => expect(execa).toHaveBeenCalledTimes(1))
  expect(proc.active).toBe(1)
  await proc.cancel()
  await pending
  expect(proc.active).toBe(0)
  await expect(proc.run('example', [])).rejects.toThrow()
})

it('forwards both streams before completion, retaining the final result', async () => {
  const output = vi.fn()
  const proc = createProcesses(undefined, output)
  const stdout = new PassThrough(),
    stderr = new PassThrough()
  const result = { stdout: 'done', stderr: 'warning', exitCode: 0 }
  const deferred = Promise.withResolvers<typeof result>()
  execa.mockReturnValueOnce(Object.assign(deferred.promise, { stdout, stderr }))
  const task = proc.run('example', [], { stream: true })
  await vi.waitFor(() => expect(stderr.listenerCount('data')).toBe(1))
  stdout.write('done')
  stderr.write('warning')
  expect(output.mock.calls).toEqual([
    ['stdout', 'done'],
    ['stderr', 'warning'],
  ])
  deferred.resolve(result)
  await expect(task).resolves.toEqual(result)
})

it('treats timeouts as failures even when output is parseable', async () => {
  execa.mockResolvedValueOnce(Object.assign(new Error('timeout'), { exitCode: 0, timedOut: true, stdout: '{}' }))
  const proc = createProcesses()
  await expect(proc.run('example', [])).rejects.toThrow('timeout')
  expect(proc.active).toBe(0)
})
