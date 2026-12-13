import { log, spinner } from '@clack/prompts'
import pc from 'picocolors'
import type { Selection } from '../app/workflow'
import type { UpdateResult } from '../package-managers/types'

export function createProgress(onCancel: () => void) {
  let active = spinner({ onCancel })

  function start(message?: string) {
    active = spinner({ onCancel })
    active.start(message)
    // Clack's raw key handler exits immediately. Let the terminal deliver SIGINT instead.
    process.stdin.setRawMode(false)
  }

  function startUpdate(tool: Selection) {
    log.step(`Updating ${pc.cyan(tool.manager.name)} - ${pc.green(tool.name)} ...`)
    start()
  }

  function finishUpdate(result: UpdateResult) {
    if (!result.success) active.error('Update failed. See the log for details.')
    else if (result.manual) active.stop(pc.yellow('Manual action required. Check lifecycle scripts.'))
    else active.stop('Update completed.')
  }

  return {
    start,
    stop: (message: string) => active.stop(message),
    clear: () => active.clear(),
    upgrade: { start: startUpdate, finish: finishUpdate },
  }
}
