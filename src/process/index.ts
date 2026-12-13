import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execa } from 'execa'
import type { Logger } from 'pino'
import { cleanPath } from '../utils'

export interface CommandOptions {
  env?: Record<string, string>
  timeout?: number
}

export interface Result {
  stdout: string
  stderr: string
  exitCode: number
}

export type Run = (file: string, args: string[], options?: CommandOptions) => Promise<Result>

export function createProcesses(log?: Logger) {
  const controller = new AbortController()
  const { signal } = controller
  const active = new Set<Promise<Result>>()

  async function execute(file: string, args: string[], options: CommandOptions) {
    signal.throwIfAborted()
    const cwd = await mkdtemp(join(tmpdir(), 'toolup-'))
    try {
      signal.throwIfAborted()
      log?.debug({ file, args, cwd }, 'Running command')
      const result = await execa(file, args, {
        cwd,
        env: { PATH: cleanPath(process.env.PATH ?? ''), ...options.env },
        stdin: 'ignore',
        timeout: options.timeout ?? 60_000,
        cancelSignal: signal,
        reject: false,
        stripFinalNewline: false,
      })
      const { stdout, stderr, exitCode, timedOut, isCanceled } = result
      log?.debug(
        { file, args, stdout, stderr, exitCode, timedOut, isCanceled, signal: result.signal },
        'Command finished',
      )
      if (exitCode === undefined || timedOut || isCanceled || result.isMaxBuffer) throw result
      return { stdout, stderr, exitCode }
    } catch (err) {
      log?.warn({ err, file, args }, 'Command failed')
      throw err
    } finally {
      await rm(cwd, { recursive: true, force: true })
    }
  }

  const run: Run = async (file, args, options = {}) => {
    const task = execute(file, args, options)
    active.add(task)
    try {
      return await task
    } finally {
      active.delete(task)
    }
  }

  return {
    run,
    signal,
    get active() {
      return active.size
    },
    async cancel() {
      controller.abort()
      await Promise.allSettled(active)
    },
  }
}
