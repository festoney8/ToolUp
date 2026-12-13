import { it, expect, vi } from 'vitest'
import { mkdtempSync, writeFileSync, utimesSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createLogger } from './index'

it('uses the configured level even when TOOLUP_LOG_LEVEL is set', ({ onTestFinished }) => {
  vi.stubEnv('TOOLUP_LOG_LEVEL', 'trace')
  onTestFinished(() => {
    vi.unstubAllEnvs()
  })
  const dir = mkdtempSync(join(tmpdir(), 'toolup-test-'))
  onTestFinished(() => rmSync(dir, { recursive: true, force: true }))
  const { log, close } = createLogger('warn', dir)
  close()
  expect(log.level).toBe('warn')
})

it('logs to a timestamped file and removes only stale ToolUp logs', ({ onTestFinished }) => {
  const dir = mkdtempSync(join(tmpdir(), 'toolup-test-'))
  onTestFinished(() => rmSync(dir, { recursive: true, force: true }))
  for (const file of ['1.log', 'other.log']) {
    writeFileSync(join(dir, file), '')
    utimesSync(join(dir, file), 0, 0)
  }
  const { log, path, close } = createLogger('invalid', dir)
  log.debug('testing')
  close()
  expect(log.level).toBe('debug')
  expect(readFileSync(path, 'utf8')).toContain('testing')
  expect(readdirSync(dir).sort()).toEqual([expect.stringMatching(/^\d{13}\.log$/), 'other.log'])
})
