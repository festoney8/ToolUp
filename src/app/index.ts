import { isCancel } from '@clack/core'
import { runCli } from '../cli'
import { createProgress } from '../cli/progress'
import { defaultConfig } from '../config'
import { createLogger } from '../logger'
import { managers } from '../package-managers'
import { createProcesses } from '../process'
import { cleanPath } from '../utils'
import { workflow } from './workflow'

export async function main() {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    console.error('ToolUp requires an interactive terminal for both stdin and stdout.')
    return 1
  }

  process.env.PATH = cleanPath(process.env.PATH ?? '')
  const config = defaultConfig()
  const logger = createLogger(config.level)
  const progress = createProgress(interrupt)
  const processes = createProcesses(logger.log, progress.output)
  const { run, signal } = processes
  let cancellation: Promise<void> | undefined

  function interrupt() {
    if (signal.aborted) return
    const running = processes.active > 0
    cancellation = processes.cancel().then(() => {
      if (running) console.error('Interrupted. Stopped running commands.')
    })
  }

  process.on('SIGINT', interrupt)
  try {
    const context = { config, run, signal, log: logger.log }
    await runCli({
      config,
      managers: managers(context),
      flow: workflow(context),
      signal,
      logPath: logger.path,
      progress,
    })
    return 0
  } catch (err) {
    progress.clear()
    if (signal.aborted || isCancel(err)) {
      await cancellation
      return 130
    }
    logger.log.error({ err }, 'Application failed')
    console.error(`ToolUp failed. See the log for details: ${logger.path}`)
    return 1
  } finally {
    process.off('SIGINT', interrupt)
    logger.close()
  }
}
