import { validRange } from '@renovatebot/pep440'
import { TIMEOUT_MS } from '../config/timeouts'
import { version } from '../versions'
import { probeOutput, stdout } from '../process/result'
import type { Context, Manager } from './types'

const env = { UV_NO_PROGRESS: '1', NO_COLOR: '1' }

function parse(text: string) {
  const rows = []
  for (const line of text.split(/\r?\n/)) {
    const match = /^([a-z0-9](?:[\w.-]*[a-z0-9])?) v(\S+)(?: \[required: ([^\]]+)\])?(?: \[latest: ([^\]]+)\])?$/i.exec(
      line,
    )
    if (!match) continue
    const [, name, raw, range, target] = match
    if (!name || ['pip', 'pipx', 'uv'].includes(name.toLowerCase()) || (range && !validRange(range))) continue
    const current = version('pep440', raw)
    if (current) rows.push({ name, current, target })
  }
  return rows
}

export function uv({ run, config }: Context): Manager {
  return {
    name: 'uv',

    async probe() {
      const text = await probeOutput(run('uv', ['self', 'version', '--short'], { env, timeout: TIMEOUT_MS.PROBE }))
      const v = version('pep440', text?.split(/\s+/)[0])
      return { version: v, supported: !!v && v.compareTo(version('pep440', '0.10.10')!) >= 0 }
    },

    async list() {
      return parse(
        stdout(await run('uv', ['tool', 'list', '--show-version-specifiers'], { env, timeout: TIMEOUT_MS.LIST })),
      ).map(({ name, current }) => ({ name, current }))
    },

    async checkUpdates(list) {
      const text = stdout(
        await run('uv', ['tool', 'list', '--outdated', '--show-version-specifiers'], {
          env,
          timeout: TIMEOUT_MS.CHECK_UPDATES,
        }),
      )
      const targets = new Map(parse(text).map((row) => [row.name, row.target]))
      return list.flatMap((tool) => {
        const latest = version('pep440', targets.get(tool.name))
        return latest && tool.current.compareTo(latest) < 0 ? [{ ...tool, latest }] : []
      })
    },

    async update({ name }) {
      const args = config.uv.ignoreVersionRange ? ['install', '--upgrade'] : ['upgrade']
      const result = await run('uv', ['tool', ...args, '--no-progress', name], { env, timeout: TIMEOUT_MS.UPDATE })
      return { success: result.exitCode === 0 }
    },
  }
}
