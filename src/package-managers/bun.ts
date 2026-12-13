import findVersions from 'find-versions'
import stripAnsi from 'strip-ansi'
import { TIMEOUT_MS } from '../config/timeouts'
import { version } from '../versions'
import { probeOutput, stdout } from '../process/result'
import type { Context, Manager } from './types'

const env = { CI: '1', NO_COLOR: '1', DO_NOT_TRACK: '1' }

export function bun({ run, config }: Context): Manager {
  return {
    name: 'bun',

    async probe() {
      const text = await probeOutput(run('bun', ['--version'], { env, timeout: TIMEOUT_MS.PROBE }))
      const v = version('semver', findVersions(text ?? '')[0])
      return { version: v, supported: !!v && v.compareTo(version('semver', '1.2.12')!) >= 0 }
    },

    async list() {
      const text = stripAnsi(stdout(await run('bun', ['pm', 'ls', '-g'], { env, timeout: TIMEOUT_MS.LIST })))
      if (!text.includes('node_modules')) throw new Error('Unexpected bun pm ls output')
      const tools = []
      for (const [, name, raw] of text.matchAll(/^[├└]──\s*((?:@[\w~.-]+\/)?[a-z0-9~][\w~.-]*)@(\S+)$/gim)) {
        if (!name || ['npm', 'pnpm', 'bun', 'yarn'].includes(name)) continue
        const current = version('semver', raw)
        if (current) tools.push({ name, current })
      }
      return tools
    },

    async checkUpdates(list) {
      const result = await run('bun', ['outdated', '-g'], { env, timeout: TIMEOUT_MS.CHECK_UPDATES })
      const tools = new Map(list.map((tool) => [tool.name, tool]))
      const updates = []
      for (const line of stripAnsi(result.stdout).split(/\r?\n/)) {
        const [, name, current, , target] = line.split(/[|│]/).map((s) => s.trim())
        if (!name || !target) continue
        const tool = tools.get(name.replace(/\s*\(.+\)$/, ''))
        const latest = version('semver', target.replace(/\s*\*$/, ''))
        if (tool && current === tool.current.raw && latest && tool.current.compareTo(latest) < 0)
          updates.push({ ...tool, latest })
      }
      return updates
    },

    async update({ name }) {
      const args = ['update', '-g']
      if (config.bun.ignoreVersionRange) args.push('--latest')
      if (config.bun.trustLifecycleScripts) args.push('--trust')
      const result = await run('bun', [...args, name], { env, timeout: TIMEOUT_MS.UPDATE })
      const text = stripAnsi(result.stdout + '\n' + result.stderr)
      const success = result.exitCode === 0 && !/^error:/m.test(text)
      return { success, manual: success && !config.bun.trustLifecycleScripts && text.includes('Blocked') }
    },
  }
}
