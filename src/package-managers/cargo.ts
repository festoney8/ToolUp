import findVersions from 'find-versions'
import { z } from 'zod'
import { TIMEOUT_MS } from '../config/timeouts'
import { version, type Version } from '../versions'
import { tryJson } from '../utils'
import { probeOutput, stdout } from '../process/result'
import type { Context, Manager } from './types'

const env = { CARGO_TERM_COLOR: 'never', CARGO_TERM_PROGRESS_WHEN: 'never', CARGO_TERM_UNICODE: 'false' }

function indexUrl(crate: string) {
  const name = crate.toLowerCase()
  let prefix = `${name.slice(0, 2)}/${name.slice(2, 4)}`
  if (name.length <= 2) prefix = String(name.length)
  if (name.length === 3) prefix = `3/${name[0]}`
  return `https://index.crates.io/${prefix}/${name}`
}
const release = z.object({ vers: z.string(), yanked: z.boolean(), rust_version: z.string().nullish() })

function bestRelease(body: string, rust: Version) {
  let best: Version | undefined
  for (const line of body.split('\n')) {
    const parsed = release.safeParse(tryJson(line))
    if (!parsed.success || parsed.data.yanked) continue
    const { vers, rust_version } = parsed.data
    if (vers.split('+')[0]!.includes('-')) continue
    if (rust_version != null) {
      const parts = rust_version.split('.')
      while (parts.length < 3) parts.push('0')
      const minimum = version('semver', parts.join('.'))
      if (!minimum || rust.compareTo(minimum) < 0) continue
    }
    const candidate = version('semver', vers)
    if (candidate && (!best || best.compareTo(candidate) < 0)) best = candidate
  }
  return best
}

export function cargo(
  { run, config, log, signal }: Context,
  request: (url: string, options: RequestInit) => Promise<Response> = fetch,
): Manager {
  let rust: Version | undefined
  let binstall = false
  return {
    name: 'cargo',

    async probe() {
      const text = await probeOutput(run('cargo', ['--version'], { env, timeout: TIMEOUT_MS.PROBE }))
      rust = version('semver', findVersions(text ?? '')[0])
      if (!rust || rust.compareTo(version('semver', '1.41.0')!) < 0) return { supported: false, version: rust }
      binstall = (await probeOutput(run('cargo', ['binstall', '-h'], { env, timeout: TIMEOUT_MS.PROBE }))) !== undefined
      return { supported: true, version: rust, binstall }
    },

    async list() {
      const text = stdout(await run('cargo', ['install', '--list'], { env, timeout: TIMEOUT_MS.LIST }))
      const tools = []
      for (const [, name, raw] of text.matchAll(/^([a-zA-Z][\w-]{0,63}) v(\S+):$/gm)) {
        const current = version('semver', raw)
        if (name && current) tools.push({ name, current })
      }
      return tools
    },

    async checkUpdates(list) {
      if (!rust) throw new Error('Cargo has not been detected')
      const updates = []
      const failures: unknown[] = []
      for (const tool of list) {
        signal?.throwIfAborted()
        const timeout = AbortSignal.timeout(TIMEOUT_MS.CARGO_INDEX)
        const url = indexUrl(tool.name)
        try {
          const response = await request(url, { signal: signal ? AbortSignal.any([signal, timeout]) : timeout })
          if (response.status === 404) continue
          if (!response.ok) throw new Error(`Cargo index returned HTTP ${response.status}`)
          const latest = bestRelease(await response.text(), rust)
          if (latest && tool.current.compareTo(latest) < 0) updates.push({ ...tool, latest })
        } catch (err) {
          signal?.throwIfAborted()
          failures.push(err)
          log?.warn({ err, url }, 'Cargo index unavailable')
        }
      }
      if (list.length && failures.length === list.length) throw new AggregateError(failures, 'Cargo index unavailable')
      return updates
    },

    async update({ name, current, latest }) {
      if (!rust || current.compareTo(latest) >= 0) return { success: false }
      const fast = binstall && config.cargo.useBinstall
      const args = [fast ? 'binstall' : 'install']
      if (
        !fast &&
        rust.compareTo(version('semver', '1.51.0')!) >= 0 &&
        rust.compareTo(version('semver', '1.100.0')!) < 0
      )
        args.push('--locked')
      const result = await run('cargo', [...args, name, '--version', latest.raw], {
        env,
        timeout: TIMEOUT_MS.COMPILE_UPDATE,
      })
      return { success: result.exitCode === 0 }
    },
  }
}
