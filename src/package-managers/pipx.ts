import { z } from 'zod'
import { TIMEOUT_MS } from '../config/timeouts'
import { jsonOutput } from '../utils'
import { version } from '../versions'
import { probeOutput, stdout } from '../process/result'
import type { Context, Manager } from './types'

const env = { PIPX_USE_EMOJI: '0' }
const metadata = z.object({
  injected_packages: z.record(z.string(), z.unknown()),
  main_package: z.object({ package: z.string(), package_version: z.string(), pinned: z.boolean(), suffix: z.string() }),
})
const outdated = z.object({
  status: z.literal('success'),
  data: z.object({
    packages: z.array(
      z.object({ package: z.string(), injected: z.boolean(), pinned: z.boolean(), latest_version: z.string() }),
    ),
  }),
})

export function pipx({ run }: Context): Manager {
  return {
    name: 'pipx',

    async probe() {
      const v = version('pep440', await probeOutput(run('pipx', ['--version'], { env, timeout: TIMEOUT_MS.PROBE })))
      return { version: v, supported: !!v && v.compareTo(version('pep440', '1.16.0')!) >= 0 }
    },

    async list() {
      const text = stdout(await run('pipx', ['list', '--output', 'json'], { env, timeout: TIMEOUT_MS.LIST }))
      const { venvs } = z.object({ venvs: z.record(z.string(), z.object({ metadata })) }).parse(jsonOutput(text))
      return Object.values(venvs).flatMap(({ metadata }) => {
        const { package: name, package_version, pinned, suffix } = metadata.main_package
        if (pinned || suffix || Object.keys(metadata.injected_packages).length) return []
        if (['pip', 'pipx', 'uv'].includes(name.toLowerCase()) || !/^[a-z0-9][\w.-]*$/i.test(name)) return []
        const current = version('pep440', package_version)
        return current ? [{ name, current }] : []
      })
    },

    async checkUpdates(list) {
      const text = stdout(
        await run('pipx', ['list', '--outdated', '--output', 'json'], { env, timeout: TIMEOUT_MS.CHECK_UPDATES }),
      )
      const { data } = outdated.parse(jsonOutput(text))
      const tools = new Map(list.map((tool) => [tool.name, tool]))
      return data.packages.flatMap((row) => {
        const tool = tools.get(row.package)
        if (!tool || row.injected || row.pinned) return []
        const latest = version('pep440', row.latest_version)
        return latest && tool.current.compareTo(latest) < 0 ? [{ ...tool, latest }] : []
      })
    },

    async update({ name }) {
      const result = await run('pipx', ['upgrade', name, '--output', 'json'], { env, timeout: TIMEOUT_MS.UPDATE })
      const { status } = z.object({ status: z.string() }).parse(jsonOutput(result.stdout))
      return { success: status === 'success' }
    },
  }
}
