import { log, spinner } from '@clack/prompts'
import pc from 'picocolors'
import stripAnsi from 'strip-ansi'
import type { Selection } from '../app/workflow'
import type { UpdateResult } from '../package-managers/types'
import type { Output } from '../process'

export function createProgress(onCancel: () => void) {
  let active = spinner({ onCancel })
  const pending = { stdout: '', stderr: '' }

  function start(message = '') {
    active = spinner({ onCancel })
    active.start(message)
    // Clack's raw key handler exits immediately. Let the terminal deliver SIGINT instead.
    process.stdin.setRawMode(false)
  }

  const output: Output = (stream, chunk) => {
    const lines = (pending[stream] + chunk).split(/[\r\n]/)
    pending[stream] = lines.at(-1) ?? ''
    for (const line of lines.reverse()) {
      const text = stripAnsi(line).trim()
      if (text) {
        active.message(text)
        break
      }
    }
  }

  function startUpdate(tool: Selection) {
    log.step(`Updating ${pc.cyan(tool.manager.name)} - ${pc.green(tool.name)} ...`)
    pending.stdout = pending.stderr = ''
    start()
  }

  function finishUpdate(result: UpdateResult) {
    if (!result.success) active.error('Failed · Update failed. See the log for details.')
    else if (result.manual) active.stop(pc.yellow('Completed · Manual action required. Check lifecycle scripts.'))
    else active.stop('Completed · Update completed.')
  }

  return {
    start,
    stop: (message: string) => active.stop(message),
    clear: () => active.clear(),
    output,
    upgrade: { start: startUpdate, finish: finishUpdate },
  }
}
