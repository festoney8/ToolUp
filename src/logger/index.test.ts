import { it, expect, vi } from 'vitest'
import { mkdtempSync, writeFileSync, utimesSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createLogger, logLevel } from './index'

it('uses a valid environment override and falls back to debug', () => {
  expect(logLevel('warn', 'trace')).toBe('trace')
  expect(logLevel('warn', 'bad')).toBe('warn')
  expect(logLevel('bad', 'bad')).toBe('debug')
})

it('logs to a timestamped file and removes only stale ToolUp logs', ({ onTestFinished }) => {
  vi.stubEnv('TOOLUP_LOG_LEVEL', 'debug')
  onTestFinished(() => {
    vi.unstubAllEnvs()
  })
  const dir = mkdtempSync(join(tmpdir(), 'toolup-test-'))
  onTestFinished(() => rmSync(dir, { recursive: true, force: true }))
  for (const file of ['1.log', 'other.log']) {
    writeFileSync(join(dir, file), '')
    utimesSync(join(dir, file), 0, 0)
  }
  const { log, path, close } = createLogger('debug', dir)
  log.debug('testing')
  close()
  expect(readFileSync(path, 'utf8')).toContain('testing')
  expect(readdirSync(dir).sort()).toEqual([expect.stringMatching(/^\d{13}\.log$/), 'other.log'])
})
