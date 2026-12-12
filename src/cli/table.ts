import { note } from '@clack/prompts'
import pc from 'picocolors'
import { table } from 'table'
import type { Report, Selection } from '../app/workflow'

const columns = ['Manager', 'Package', 'Current', 'Latest']

function showTable(title: string, headers: string[], rows: string[][]) {
  const text = table([headers.map((name) => pc.cyan(name)), ...rows], {
    drawHorizontalLine: () => false,
    drawVerticalLine: () => false,
  })
  note(text.trimEnd(), title)
}

export function showUpdates(tools: Selection[]) {
  const rows = tools.map(({ manager, name, current, latest }) => [
    manager.name,
    name,
    pc.green(current.raw),
    pc.red(latest.raw),
  ])
  showTable('Available updates', columns, rows)
}

export function showReport({ rows, summary }: Report, logPath: string) {
  const results = rows.map(({ manager, name, current, latest, success, manual }) => {
    const below = current && current.compareTo(latest) < 0
    const status = []
    if (!success) status.push(pc.red('Failed'))
    if (success && below) status.push(pc.yellow('Limited'))
    if (success && manual) status.push(pc.yellow('Manual action'))
    return [
      manager,
      name,
      current ? pc.green(current.raw) : pc.gray('Unknown'),
      below ? pc.red(latest.raw) : pc.green(latest.raw),
      status.join(' · ') || 'Updated',
    ]
  })
  showTable('Report', [...columns, 'Status'], results)

  const counts = [
    `Success ${pc.green(summary.success)}`,
    `Failed ${pc.red(summary.failed)}`,
    `Limited ${pc.yellow(summary.belowTarget)}`,
    `Manual action ${pc.yellow(summary.manual)}`,
  ]
  note(`${counts.join(' · ')}\nLog file: ${pc.cyan(logPath)}`, 'Summary')
}
