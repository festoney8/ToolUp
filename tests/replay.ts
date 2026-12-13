import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { expect } from 'vitest'
import { defaultConfig } from '../src/config'
import type { Run } from '../src/process'

// Exclude HOME, registry overrides and other details of the recording sandbox.
const managedEnv = new Set([
  'NPM_CONFIG_YES',
  'NPM_CONFIG_PROGRESS',
  'NPM_CONFIG_FUND',
  'NPM_CONFIG_UPDATE_NOTIFIER',
  'NPM_CONFIG_COLOR',
  'npm_config_dangerously_allow_all_scripts',
  'NO_COLOR',
  'CI',
  'DO_NOT_TRACK',
  'PIP_NO_INPUT',
  'PIP_NO_COLOR',
  'PIP_DISABLE_PIP_VERSION_CHECK',
  'PIP_PROGRESS_BAR',
  'PIP_BREAK_SYSTEM_PACKAGES',
  'PIPX_USE_EMOJI',
  'UV_NO_PROGRESS',
  'GOTOOLCHAIN',
  'CARGO_TERM_COLOR',
  'CARGO_TERM_PROGRESS_WHEN',
  'CARGO_TERM_UNICODE',
  'DOTNET_NOLOGO',
  'DOTNET_CLI_UI_LANGUAGE',
  'DOTNET_CLI_TELEMETRY_OPTOUT',
])

type FixtureOperation = 'probe' | 'list' | 'recheck' | 'checkUpdates' | 'update'

interface Recording {
  commands: {
    operation: FixtureOperation
    executable: string
    args: string[]
    env: Record<string, string>
    stdout: string
    stderr: string
    exitCode: number | null
    signal: string | null
    error: string | null
    stdin: string
  }[]
  files?: string[]
  requests?: { url: string; method: string; status: number; body: string }[]
  config: Record<string, boolean>
}

export function fixtures(manager: string) {
  const root = join(import.meta.dirname, 'fixtures', manager)
  const dirs = (path: string) =>
    readdirSync(path, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
  return dirs(root).flatMap((version) => dirs(join(root, version)).map((scenario) => ({ manager, version, scenario })))
}

function expectedTimeout(manager: string, operation: FixtureOperation): number {
  switch (operation) {
    case 'probe':
    case 'list':
    case 'recheck':
      return 15_000
    case 'checkUpdates':
      return manager === 'go' || manager === 'dotnet' ? 30_000 : 60_000
    case 'update':
      return manager === 'go' || manager === 'cargo' ? 1_800_000 : 600_000
    default:
      throw new Error(`Unexpected fixture operation: ${operation}`)
  }
}

export function replay({ manager, version, scenario }: { manager: string; version: string; scenario: string }) {
  const dir = join(import.meta.dirname, 'fixtures', manager, version, scenario)
  const read = (file: string) => readFileSync(join(dir, file), 'utf8')
  const data: Recording = JSON.parse(read('commands.json'))
  const config = defaultConfig()
  if (manager in config) Object.assign(config[manager as keyof typeof config], data.config)
  const commands = data.commands.slice()
  const requests = data.requests?.slice() ?? []
  const run: Run = async (file, args, options = {}) => {
    const record = commands[0]!
    expect(file).toBe(record.executable)
    expect(args).toEqual(record.args)
    expect(record.stdin).toBe('ignore')
    expect(options.timeout).toBe(expectedTimeout(manager, record.operation))
    if (record.error || record.signal || record.exitCode === null) {
      commands.shift()
      throw Object.assign(new Error(record.error ?? record.signal ?? 'Missing exit code'), {
        code: record.error,
        signal: record.signal,
      })
    }
    const env = Object.fromEntries(Object.entries(record.env).filter(([key]) => managedEnv.has(key)))
    expect(options.env).toEqual(env)
    commands.shift()
    return { stdout: read(record.stdout), stderr: read(record.stderr), exitCode: record.exitCode }
  }
  const request = async (url: string) => {
    const record = requests[0]!
    expect(record.method).toBe('GET')
    expect(url).toBe(record.url)
    requests.shift()
    return new Response(read(record.body), { status: record.status })
  }
  return {
    run,
    config,
    request,
    files: data.files ?? [],
    next: () => commands[0]?.operation,
    done() {
      expect(commands.map((c) => c.operation)).toEqual([])
      expect(requests).toEqual([])
    },
  }
}
