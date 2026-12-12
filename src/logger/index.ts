import envPaths from 'env-paths'
import { mkdirSync, readdirSync, statSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'
import pino from 'pino'

const levels = ['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']

export function logLevel(configured: string, override = process.env.TOOLUP_LOG_LEVEL) {
  if (override && levels.includes(override)) return override
  return levels.includes(configured) ? configured : 'debug'
}

export function createLogger(level: string, dir = envPaths('toolup', { suffix: '' }).log) {
  mkdirSync(dir, { recursive: true, mode: 0o700 })
  const now = Date.now()
  const path = join(dir, `${now}.log`)
  const file = pino.destination({ dest: path, sync: true })
  const log = pino({ level: logLevel(level) }, file)
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isFile() || !/^\d+\.log$/.test(entry.name)) continue
    const old = join(dir, entry.name)
    try {
      if (now - statSync(old).mtimeMs > 3 * 86400000) unlinkSync(old)
    } catch (err) {
      log.warn({ err }, 'Log cleanup failed')
    }
  }
  return { log, path, close: () => file.end() }
}
