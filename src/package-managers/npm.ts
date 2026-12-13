import findVersions from 'find-versions'
import { z } from 'zod'
import { TIMEOUT_MS } from '../config/timeouts'
import { version } from '../versions'
import { jsonOutput } from '../utils'
import { probeOutput, stdout } from '../process/result'
import type { Context, Manager } from './types'

const env = {
  NPM_CONFIG_YES: 'true',
  NPM_CONFIG_PROGRESS: 'false',
  NPM_CONFIG_FUND: 'false',
  NPM_CONFIG_UPDATE_NOTIFIER: 'false',
  NPM_CONFIG_COLOR: 'false',
}
const packages = z.record(
  z.string(),
  z.object({ version: z.unknown().optional(), resolved: z.unknown().optional(), problems: z.unknown().optional() }),
)
const outdated = z.record(
  z.string(),
  z.object({ current: z.unknown().optional(), latest: z.unknown().optional(), code: z.unknown().optional() }),
)

export function npm({ run, config, log }: Context): Manager {
  let supportsScripts = false
  return {
    name: 'npm',

    async probe() {
      const output = await probeOutput(run('npm', ['--version'], { env, timeout: TIMEOUT_MS.PROBE }))
      const v = version('semver', findVersions(output ?? '')[0])
      supportsScripts = !!v && v.compareTo(version('semver', '12.0.0')!) >= 0
      return { version: v, supported: !!v && v.compareTo(version('semver', '8.0.0')!) >= 0 }
    },

    async list() {
      const text = stdout(await run('npm', ['ls', '-g', '--depth=0', '--json'], { env, timeout: TIMEOUT_MS.LIST }))
      const { dependencies } = z.object({ dependencies: packages.optional() }).parse(jsonOutput(text))
      return Object.entries(dependencies ?? {}).flatMap(([name, p]) => {
        if (['npm', 'pnpm', 'bun', 'yarn'].includes(name)) return []
        const current = version('semver', p.version)
        if (!current || p.resolved !== undefined || p.problems || !/^(?:@[\w~.-]+\/)?[a-z0-9~][\w~.-]*$/i.test(name)) {
          log?.warn({ name }, 'Skipping unsupported npm dependency')
          return []
        }
        return [{ name, current }]
      })
    },

    async checkUpdates(list) {
      const result = await run('npm', ['outdated', '-g', '--json'], { env, timeout: TIMEOUT_MS.CHECK_UPDATES })
      const data = outdated.parse(jsonOutput(result.stdout))
      if (data.error?.code) throw new Error(result.stderr || 'npm outdated failed')
      return list.flatMap((tool) => {
        const row = data[tool.name]
        const latest = version('semver', row?.latest)
        return row?.current === tool.current.raw && latest && tool.current.compareTo(latest) < 0
          ? [{ ...tool, latest }]
          : []
      })
    },

    async update({ name }) {
      const allow = supportsScripts && config.npm.allowLifecycleScripts
      const result = await run('npm', ['update', '-g', name], {
        timeout: TIMEOUT_MS.UPDATE,
        env: allow ? { ...env, npm_config_dangerously_allow_all_scripts: 'true' } : env,
      })
      const text = result.stdout + '\n' + result.stderr
      const success = result.exitCode === 0 && !/npm error|ERR!/i.test(text)
      return { success, manual: success && supportsScripts && !allow && /npm warn install-scripts/i.test(text) }
    },
  }
}
