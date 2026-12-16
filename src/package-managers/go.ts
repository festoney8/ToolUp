import { readdir, stat } from 'node:fs/promises'
import { homedir } from 'node:os'
import { delimiter, join } from 'node:path'
import { z } from 'zod'
import { TIMEOUT_MS } from '../config/timeouts'
import { jsonOutput } from '../utils'
import { version, type Version } from '../versions'
import { probeOutput, stdout } from '../process/result'
import type { Context, Manager, Tool } from './types'

interface GoTool extends Tool {
  module: string
  tags?: string
}

async function executables(dir: string) {
  try {
    const files = await readdir(dir, { withFileTypes: true })
    const names = []
    for (const file of files) {
      if (!file.isFile()) continue
      if (process.platform === 'win32') {
        if (file.name.toLowerCase().endsWith('.exe')) names.push(file.name)
      } else {
        const { mode } = await stat(join(dir, file.name))
        if (mode & 0o111) names.push(file.name)
      }
    }
    return names
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return []
    throw error
  }
}

const buildInfo = z.object({
  Path: z.string(),
  Main: z.object({ Path: z.string(), Version: z.string() }),
  Settings: z.array(z.object({ Key: z.string(), Value: z.string().optional() })).optional(),
})

function parseBuild(text: string, json: boolean) {
  if (json) {
    const info = buildInfo.safeParse(jsonOutput(text))
    if (info.success) {
      const { Path, Main, Settings } = info.data
      const tags = Settings?.find((setting) => setting.Key === '-tags')?.Value
      return { name: Path, module: Main.Path, raw: Main.Version, tags }
    }
  } else {
    const name = /^\s*path\s+(\S+)\s*$/m.exec(text)?.[1]
    const mod = /^\s*mod\s+(\S+)\s+(\S+)/m.exec(text)
    const tags = /^\s*build\s+-tags=(\S+)\s*$/m.exec(text)?.[1]
    if (name && mod) return { name, module: mod[1]!, raw: mod[2]!, tags }
  }
}

function parseTool(text: string, json: boolean): GoTool | undefined {
  const info = parseBuild(text, json)
  if (!info || !info.raw.startsWith('v')) return
  const { name, module, raw, tags } = info
  if (![name, module].every((path) => /^[\w][\w./~-]*$/.test(path))) return
  const current = version('semver', raw)
  if (current) return { name, module, current, tags }
}

export function go({ run, config, log, signal }: Context, files = executables): Manager<GoTool> {
  let local: Version<'go'> | undefined
  let directories: string[] | undefined
  const env = () => ({ GOTOOLCHAIN: config.go.autoToolchain ? 'auto' : 'local' })
  async function query(timeout: number, ...args: string[]) {
    return stdout(await run('go', args, { env: env(), timeout })).trim()
  }

  async function binDirs() {
    const bin = await query(TIMEOUT_MS.LIST, 'env', 'GOBIN')
    if (bin) return [bin]
    const paths = (await query(TIMEOUT_MS.LIST, 'env', 'GOPATH')).split(delimiter).filter(Boolean)
    return [...new Set([...paths, join(homedir(), 'go')].map((path) => join(path, 'bin')))]
  }
  return {
    name: 'go',

    async probe() {
      const output = await probeOutput(
        run('go', ['env', 'GOVERSION'], { env: { GOTOOLCHAIN: 'local' }, timeout: TIMEOUT_MS.PROBE }),
      )
      local = version('go', output)
      return { version: local, supported: !!local && local.compareTo(version('go', 'go1.18')!) >= 0 }
    },

    async list() {
      if (!local) throw new Error('Go has not been detected')
      const json = local.compareTo(version('go', 'go1.25.0')!) >= 0
      const tools = new Map<string, GoTool>()
      directories ??= await binDirs()
      for (const dir of directories) {
        for (const file of await files(dir)) {
          signal?.throwIfAborted()
          try {
            const text = await query(TIMEOUT_MS.LIST, 'version', '-m', ...(json ? ['-json'] : []), join(dir, file))
            const tool = parseTool(text, json)
            if (!tool) log?.warn({ file }, 'Skipping unversioned Go binary')
            else if (!tools.has(tool.name)) tools.set(tool.name, tool)
          } catch (err) {
            signal?.throwIfAborted()
            log?.warn({ err, file }, 'Unable to read Go build information')
          }
        }
      }
      return [...tools.values()]
    },

    async checkUpdates(list) {
      if (!local) throw new Error('Go has not been detected')
      const targets = new Map<string, Version>()
      const modules = new Set(list.map((tool) => tool.module))
      const failures: unknown[] = []
      for (const module of modules) {
        signal?.throwIfAborted()
        try {
          const text = await query(TIMEOUT_MS.CHECK_UPDATES_ITEM, 'list', '-m', '-json', `${module}@latest`)
          const data = z.object({ Version: z.string(), GoVersion: z.string() }).parse(jsonOutput(text))
          const latest = version('semver', data.Version)
          const minimum = version('go', 'go' + data.GoVersion)
          if (!latest || !minimum || (!config.go.autoToolchain && minimum.compareTo(local) > 0)) {
            log?.warn({ module }, 'Invalid or incompatible Go target')
            continue
          }
          targets.set(module, latest)
        } catch (err) {
          signal?.throwIfAborted()
          failures.push(err)
          log?.warn({ err, module }, 'Go version query failed')
        }
      }
      if (modules.size && failures.length === modules.size)
        throw new AggregateError(failures, 'Go module queries failed')
      return list.flatMap((tool) => {
        const latest = targets.get(tool.module)
        return latest && tool.current.compareTo(latest) < 0 ? [{ ...tool, latest }] : []
      })
    },

    async update({ name, current, latest, tags }) {
      if (current.compareTo(latest) >= 0) return { success: false }
      const result = await run('go', ['install', ...(tags ? [`-tags=${tags}`] : []), `${name}@latest`], {
        env: env(),
        timeout: TIMEOUT_MS.COMPILE_UPDATE,
      })
      return { success: result.exitCode === 0 }
    },
  }
}
