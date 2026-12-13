import { z } from 'zod'
import { TIMEOUT_MS } from '../config/timeouts'
import { jsonOutput } from '../utils'
import { version } from '../versions'
import { probeOutput, stdout } from '../process/result'
import type { Context, Manager } from './types'

const env = { DOTNET_NOLOGO: '1', DOTNET_CLI_UI_LANGUAGE: 'en', DOTNET_CLI_TELEMETRY_OPTOUT: '1', NO_COLOR: '1' }
const packages = z.object({ data: z.array(z.object({ packageId: z.string(), version: z.string() })) })
const problems = z.array(z.unknown()).nullish()
const search = z.object({
  problems,
  searchResult: z.array(
    z.object({
      problems,
      packages: z.array(
        z.object({ id: z.string(), version: z.string().nullish(), latestVersion: z.string().nullish() }),
      ),
    }),
  ),
})

function parseTable(text: string) {
  const lines = text.split(/\r?\n/)
  const header = lines.findIndex((line) => /^-+\s*$/.test(line))
  if (header < 0) throw new Error('Missing dotnet list header')
  return lines.slice(header + 1).flatMap((line) => {
    const match = /^(\S+)\s+(\S+)\s+.+$/.exec(line)
    return match ? [{ packageId: match[1]!, version: match[2]! }] : []
  })
}

export function dotnet({ run, log, signal }: Context): Manager {
  let json = false
  return {
    name: 'dotnet',

    async probe() {
      if ((await probeOutput(run('dotnet', ['tool', '-h'], { env, timeout: TIMEOUT_MS.PROBE }))) === undefined)
        return { supported: false }
      const canSearch =
        (await probeOutput(run('dotnet', ['package', 'search', '-h'], { env, timeout: TIMEOUT_MS.PROBE }))) !==
        undefined
      const text = await probeOutput(run('dotnet', ['--version'], { env, timeout: TIMEOUT_MS.PROBE }))
      const v = version('nuget', text?.split(/\r?\n/)[0])
      json = !!v && v.compareTo(version('nuget', '9.0.100')!) >= 0
      return { version: v, supported: canSearch && !!v && v.compareTo(version('nuget', '8.0.200')!) >= 0 }
    },

    async list() {
      const args = ['tool', 'list', '-g']
      if (json) args.push('--format', 'json')
      const text = stdout(await run('dotnet', args, { env, timeout: TIMEOUT_MS.LIST }))
      const list = json ? packages.parse(jsonOutput(text)).data : parseTable(text)
      return list.flatMap((row) => {
        const current = version('nuget', row.version)
        return current && /^\w+(?:[.-]\w+)*$/.test(row.packageId)
          ? [{ id: row.packageId.toLowerCase(), name: row.packageId, current }]
          : []
      })
    },

    async checkUpdates(list) {
      const updates = []
      const failures: unknown[] = []
      for (const tool of list) {
        signal?.throwIfAborted()
        const args = ['package', 'search', tool.name, '--exact-match', '--format', 'json']
        let data
        try {
          const text = stdout(await run('dotnet', args, { env, timeout: TIMEOUT_MS.CHECK_UPDATES_ITEM }))
          data = search.parse(jsonOutput(text))
        } catch (err) {
          signal?.throwIfAborted()
          failures.push(err)
          log?.warn({ err, tool: tool.name }, 'NuGet search failed')
          continue
        }
        if (data.problems?.length) log?.warn({ problems: data.problems }, 'NuGet search problems')
        let latest = tool.current
        for (const source of data.searchResult) {
          if (source.problems?.length) log?.warn({ problems: source.problems }, 'NuGet source problems')
          for (const pkg of source.packages) {
            if (pkg.id.toLowerCase() !== tool.name.toLowerCase()) continue
            const v = version('nuget', pkg.version ?? pkg.latestVersion)
            if (v && latest.compareTo(v) < 0) latest = v
          }
        }
        if (latest !== tool.current) updates.push({ ...tool, latest })
      }
      if (list.length && failures.length === list.length) throw new AggregateError(failures, 'NuGet searches failed')
      return updates
    },

    async update({ name, current, latest }) {
      if (current.compareTo(latest) >= 0) return { success: false }
      const result = await run('dotnet', ['tool', 'update', '--ignore-failed-sources', '-g', name], {
        env,
        timeout: TIMEOUT_MS.UPDATE,
      })
      return { success: result.exitCode === 0 }
    },
  }
}
