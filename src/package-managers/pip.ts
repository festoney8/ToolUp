import { z } from 'zod'
import { TIMEOUT_MS } from '../config/timeouts'
import { version } from '../versions'
import { jsonOutput } from '../utils'
import { probeOutput, stdout } from '../process/result'
import type { Context, Manager, Tool } from './types'

const env = { PIP_NO_INPUT: '1', PIP_NO_COLOR: '1', PIP_DISABLE_PIP_VERSION_CHECK: '1', PIP_PROGRESS_BAR: 'off' }
const managedCheck = `import sys, sysconfig, os; print(sys.prefix == sys.base_prefix and os.path.exists(os.path.join(sysconfig.get_path('stdlib'), 'EXTERNALLY-MANAGED')))`
const metadata = `import importlib.metadata as metadata
import json

packages = {
    dist.metadata["Name"]: dist.version
    for dist in metadata.distributions()
    if dist.read_text("direct_url.json") is None
    and (dist.read_text("INSTALLER") or "").strip() == "pip"
    and any(e.group == "console_scripts" for e in dist.entry_points)
}

print(json.dumps(packages))`
const normalize = (name: string) => name.toLowerCase().replace(/[-_.]+/g, '-')

interface PipTool extends Tool {
  user: boolean
}

export function pip({ run, config }: Context, platform = process.platform): Manager<PipTool> {
  let python = 'python'
  let managed = false

  async function query(timeout: number, ...args: string[]) {
    return jsonOutput(stdout(await run(python, args, { env, timeout })))
  }

  async function names(flag: string) {
    const rows = z
      .array(z.object({ name: z.string() }))
      .parse(await query(TIMEOUT_MS.LIST, '-m', 'pip', 'list', flag, '--format', 'json'))
    return new Set(rows.map((row) => normalize(row.name)))
  }
  return {
    name: 'pip',

    async probe() {
      managed = false
      for (const executable of platform === 'win32' ? ['python'] : ['python3', 'python']) {
        const text = await probeOutput(run(executable, ['--version'], { env, timeout: TIMEOUT_MS.PROBE }))
        const interpreter = version('pep440', text?.match(/^Python (\S+)/)?.[1])
        if (!interpreter) continue
        if (interpreter.compareTo(version('pep440', '3.8')!) < 0) return { supported: false }
        python = executable
        const output = await probeOutput(run(python, ['-m', 'pip', '--version'], { env, timeout: TIMEOUT_MS.PROBE }))
        const v = version('pep440', output?.match(/^pip (\S+) from /)?.[1])
        if (!v || v.compareTo(version('pep440', '20.1')!) < 0) return { supported: false, version: v }
        if (v.compareTo(version('pep440', '23.0')!) >= 0) {
          const flag = stdout(await run(python, ['-c', managedCheck], { env, timeout: TIMEOUT_MS.PROBE })).trim()
          if (flag !== 'True' && flag !== 'False') throw new Error('Unknown PEP 668 status')
          managed = flag === 'True'
        }
        return { version: v, supported: true, managed }
      }
      return { supported: false }
    },

    async list() {
      const packages = z.record(z.string(), z.unknown()).parse(await query(TIMEOUT_MS.LIST, '-c', metadata))
      const user = await names('--user')
      const editable = await names('-e')
      return Object.entries(packages).flatMap(([name, raw]) => {
        const id = normalize(name)
        if (!/^[a-z0-9][a-z0-9-]*$/.test(id) || ['pip', 'pipx', 'uv'].includes(id) || editable.has(id)) return []
        const current = version('pep440', raw)
        return current ? [{ id, name, current, user: user.has(id) }] : []
      })
    },

    async checkUpdates(list) {
      if (managed && !config.pip.breakSystemPackages) return []
      const rows = z
        .array(z.object({ name: z.string(), latest_version: z.unknown() }))
        .parse(
          await query(
            TIMEOUT_MS.CHECK_UPDATES,
            '-m',
            'pip',
            'list',
            '--outdated',
            '--exclude-editable',
            '--format',
            'json',
          ),
        )
      const targets = new Map(rows.map((row) => [normalize(row.name), row.latest_version]))
      return list.flatMap((tool) => {
        const latest = version('pep440', targets.get(normalize(tool.name)))
        return latest && tool.current.compareTo(latest) < 0 ? [{ ...tool, latest }] : []
      })
    },

    async update({ name, user }) {
      if (managed && !config.pip.breakSystemPackages) return { success: false }
      const args = ['-m', 'pip', 'install']
      if (user) args.push('--user')
      const result = await run(python, [...args, '--upgrade', name], {
        env: managed ? { ...env, PIP_BREAK_SYSTEM_PACKAGES: '1' } : env,
        timeout: TIMEOUT_MS.UPDATE,
      })
      return { success: result.exitCode === 0 }
    },
  }
}
