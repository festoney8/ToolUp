import pkg from '../../package.json' with { type: 'json' }
import { confirm, intro, isCancel, log, outro } from '@clack/prompts'
import pc from 'picocolors'
import type { Check, Workflow } from '../app/workflow'
import type { Config } from '../config'
import type { Manager } from '../package-managers/types'
import { multiselect, type Option } from './multiselect'
import type { createProgress } from './progress'
import { settings } from './settings'
import { bar, middleDot, versionArrow } from './symbols'
import { showReport, showUpdates } from './table'

interface Session {
  config: Config
  managers: Manager[]
  flow: Workflow
  signal: AbortSignal
  logPath: string
  progress: ReturnType<typeof createProgress>
}

function checked({ manager, candidates, status, reason }: Check) {
  const prefix = `Check update: ${pc.cyan(manager.name)}`
  if (status === 'failed') log.error(`${prefix} failed. See the log for details.`)
  else if (status === 'skipped') log.warn(`${prefix} skipped ${middleDot} ${reason}`)
  else log.step(`${prefix} ${pc.green(candidates.length)} ${candidates.length === 1 ? 'update' : 'updates'} found`)
}

export async function runCli({ config, managers, flow, signal, logPath, progress }: Session) {
  // Clack keeps abort listeners after submit. Only forward cancellation to the open prompt.
  async function ask<T>(show: (local: AbortSignal) => Promise<T>) {
    signal.throwIfAborted()
    const controller = new AbortController()
    const abort = () => controller.abort()
    signal.addEventListener('abort', abort)
    try {
      return await show(controller.signal)
    } finally {
      signal.removeEventListener('abort', abort)
    }
  }

  function select<T>(message: string, options: Option<T>[]) {
    return ask((local) => multiselect(message, options, local))
  }

  function finish(message: string) {
    signal.throwIfAborted()
    log.step(message)
    log.message(`Log file: ${pc.cyan(logPath)}`)
    outro('Finished')
  }

  intro(`ToolUp v${pkg.version}`)
  progress.start('Scanning package managers')
  const scans = await flow.scan(managers)
  signal.throwIfAborted()
  const failed = scans.filter((scan) => scan.status === 'failed')
  if (failed.length) {
    progress.clear()
    log.warn(`Scan incomplete: ${failed.map((scan) => scan.manager.name).join(', ')}. See the log for details.`)
  } else progress.stop('Scan complete')

  const available = scans.filter((scan) => scan.status === 'success' && scan.packages.length)
  if (!available.length) return finish('No package managers with available tools found.')
  console.log(bar)
  const selected = await select(
    'Select package managers to manage',
    available.map((scan) => {
      const count = scan.packages.length
      return {
        columns: [scan.manager.name],
        hint: `${count} ${count === 1 ? 'tool' : 'tools'}`,
        value: scan,
      }
    }),
  )
  if (!selected.length) return finish('No package managers selected.')

  const options = settings(selected, config)
  if (options.length) {
    const enabled = await select('Select run settings', options)
    for (const enable of enabled) enable()
  }

  const checks = await flow.check(selected, checked)
  signal.throwIfAborted()
  const candidates = checks.flatMap((check) => check.candidates)
  if (!candidates.length) return finish('No updates available.')
  showUpdates(candidates)

  const tools = await select(
    'Select tools to update',
    candidates.map((tool) => ({
      columns: [tool.manager.name, tool.name],
      hint: `${tool.current.raw} ${versionArrow} ${tool.latest.raw}`,
      value: tool,
    })),
  )
  if (!tools.length) return finish('No tools selected.')
  const proceed = await ask((local) =>
    confirm({
      message: `Update ${tools.length} selected ${tools.length === 1 ? 'tool' : 'tools'}?`,
      initialValue: true,
      signal: local,
    }),
  )
  if (isCancel(proceed)) throw proceed
  if (!proceed) return finish('No tools updated.')

  const report = await flow.upgrade(tools, progress.upgrade)
  signal.throwIfAborted()
  showReport(report, logPath)
  outro('Finished')
}
