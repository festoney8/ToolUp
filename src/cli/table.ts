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

function showManualActions(rows: Report['rows']) {
  const tools = rows.filter((row) => row.success && row.manual)
  if (!tools.length) return

  const packages = tools.map(({ manager, name }) => `${pc.cyan(manager)} - ${pc.green(name)}`)
  const instructions = `
These tools were updated, but some install scripts were blocked.
Check the log for the affected dependencies. Only run scripts you trust.

${pc.yellow('npm v12 solution:')}
Allow the dependency and rerun its scripts once.
${pc.yellow('>')} npm rebuild -g --allow-scripts=<pkg> my-tool

${pc.yellow('pnpm solution:')}
On v11.24+, review and rebuild approved dependencies.
${pc.yellow('>')} pnpm approve-builds -g
On v11.0–11.23, reinstall the tool with the dependency approved.
${pc.yellow('>')} pnpm add -g --allow-build=<pkg> my-tool

${pc.yellow('bun solution:')}
List blocked scripts, then trust each dependency you approve.
${pc.yellow('>')} bun pm -g untrusted
${pc.yellow('>')} bun pm -g trust <pkg>
`

  note(`${packages.join('\n')}\n\n${instructions.trim()}`, 'Manual action')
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
      status.join(' · ') || 'Success',
    ]
  })
  showTable('Report', [...columns, 'Status'], results)
  showManualActions(rows)

  const counts = [
    `Success ${pc.green(summary.success)}`,
    `Failed ${pc.red(summary.failed)}`,
    `Limited ${pc.yellow(summary.belowTarget)}`,
    `Manual action ${pc.yellow(summary.manual)}`,
  ]
  note(`${counts.join(' · ')}\nLog file: ${pc.cyan(logPath)}`, 'Summary')
}
