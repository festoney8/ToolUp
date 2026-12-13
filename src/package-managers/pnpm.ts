import findVersions from 'find-versions'
import isElevated from 'is-elevated'
import { z } from 'zod'
import { TIMEOUT_MS } from '../config/timeouts'
import { version } from '../versions'
import { jsonOutput, tryJson } from '../utils'
import { probeOutput, stdout } from '../process/result'
import type { Context, Manager } from './types'

const env = { NO_COLOR: '1' }
const dependencies = z.record(z.string(), z.object({ from: z.unknown().optional(), version: z.unknown().optional() }))
const outdated = z.record(z.string(), z.object({ current: z.unknown().optional(), latest: z.unknown().optional() }))
const ignored = z.object({ name: z.literal('pnpm:ignored-scripts'), packageNames: z.array(z.string()).nonempty() })

export function pnpm({ run, config, log }: Context, elevated?: boolean, platform = process.platform): Manager {
  return {
    name: 'pnpm',

    async probe() {
      const text = await probeOutput(run('pnpm', ['--version'], { env, timeout: TIMEOUT_MS.PROBE }))
      const v = version('semver', findVersions(text ?? '')[0])
      const blocked =
        v?.raw.startsWith('12.') &&
        (platform === 'linux' || platform === 'darwin') &&
        (elevated ?? (await isElevated()))
      return {
        version: v,
        supported: !!v && v.compareTo(version('semver', '11.1.0')!) >= 0 && !blocked,
      }
    },

    async list() {
      const text = stdout(await run('pnpm', ['list', '-g', '--json'], { env, timeout: TIMEOUT_MS.LIST }))
      const roots = z.array(z.object({ dependencies: dependencies.optional() })).parse(jsonOutput(text))
      return roots.flatMap((root) =>
        Object.entries(root.dependencies ?? {}).flatMap(([name, p]) => {
          if (['npm', 'pnpm', 'bun', 'yarn'].includes(name)) return []
          const current = version('semver', p.version)
          if (p.from !== name || !current || !/^(?:@[\w~.-]+\/)?[a-z0-9~][\w~.-]*$/i.test(name)) {
            log?.warn({ name }, 'Skipping invalid or aliased pnpm dependency')
            return []
          }
          return [{ name, current }]
        }),
      )
    },

    async checkUpdates(list) {
      const result = await run('pnpm', ['outdated', '-g', '--format', 'json'], {
        env,
        timeout: TIMEOUT_MS.CHECK_UPDATES,
      })
      const data = outdated.parse(jsonOutput(result.stdout))
      return list.flatMap((tool) => {
        const row = data[tool.name]
        if (row?.current !== tool.current.raw) return []
        const latest = version('semver', row.latest)
        if (!latest) log?.warn({ name: tool.name }, 'Missing pnpm target version')
        return latest && tool.current.compareTo(latest) < 0 ? [{ ...tool, latest }] : []
      })
    },

    async update({ name }) {
      const args = ['update', '--reporter=ndjson', '-g']
      if (config.pnpm.ignoreVersionRange) args.push('--latest')
      const result = await run('pnpm', [...args, name], { env, timeout: TIMEOUT_MS.UPDATE })
      const text = result.stdout + '\n' + result.stderr
      const success = result.exitCode === 0 && !/ERR_PNPM_|ERR!/.test(text)
      return { success, manual: success && text.split('\n').some((line) => ignored.safeParse(tryJson(line)).success) }
    },
  }
}
