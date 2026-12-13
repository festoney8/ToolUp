import { Prompt, isCancel } from '@clack/core'
import { symbol } from '@clack/prompts'
import width from 'fast-string-width'
import pc from 'picocolors'
import {
  bar,
  barEnd,
  bullet,
  downArrow,
  emptyMark,
  moveKeys,
  pointer,
  selectedMark,
  separator,
  upArrow,
} from './symbols'

export interface Option<T> {
  value: T
  columns: string[]
  hint?: string
}

const pageSize = 12

function align(rows: string[][]) {
  const widths: number[] = []
  for (const row of rows) {
    for (const [i, text] of row.entries()) widths[i] = Math.max(widths[i] ?? 0, width(text))
  }
  return (columns: string[], focused = false) =>
    columns
      .map((text, i) => {
        const label = focused ? pc.underline(text) : text
        if (i === columns.length - 1) return label
        return label + ' '.repeat(widths[i]! - width(text) + 4)
      })
      .join('')
}

function row(label: string, hint: string | undefined, focused: boolean, checked: boolean) {
  const mark = checked ? selectedMark : emptyMark
  return `${bar} ${focused ? pointer : ' '} ${mark} ${checked ? pc.green(label) : label}${hint ? pc.gray(` (${hint})`) : ''}`
}

export async function multiselect<T>(message: string, options: Option<T>[], signal: AbortSignal) {
  const label = align(options.map((option) => option.columns))
  const selected = new Set<Option<T>>()
  const count = options.length
  let cursor = -1 // Select All
  let start = 0

  const prompt = new Prompt<void>(
    {
      signal,
      render() {
        const title = `${symbol(this.state)}  ${message}`
        if (this.state === 'submit' || this.state === 'cancel') return title

        const focusAll = cursor === -1
        const lines = [
          title,
          `${bar}  ${pc.gray(`${moveKeys} or j/k move, space select, enter confirm, ctrl+a select all`)}`,
          bar,
          row(label(['Select All'], focusAll), `${selected.size}/${count}`, focusAll, selected.size === count),
          `${bar}   ${separator}`,
        ]
        if (start > 0) lines.push(`${bar}  ${pc.gray(`${upArrow} ${start} more`)}`)
        const end = Math.min(start + pageSize, count)
        for (let i = start; i < end; i++) {
          const option = options[i]!
          const focused = i === cursor
          lines.push(row(label(option.columns, focused), option.hint, focused, selected.has(option)))
        }
        if (end < count) lines.push(`${bar}  ${pc.gray(`${downArrow} ${count - end} more`)}`)
        lines.push(barEnd)
        return lines.join('\n')
      },
    },
    false,
  )

  prompt.on('key', (char, key) => {
    const up = key.name === 'up' || char === 'k'
    const down = key.name === 'down' || char === 'j'
    if (up || down) {
      cursor += up ? -1 : 1
      if (cursor < -1) cursor = count - 1
      if (cursor >= count) cursor = -1
      if (cursor < start) start = Math.max(0, cursor)
      if (cursor >= start + pageSize) start = cursor - pageSize + 1
    } else if ((key.ctrl && key.name === 'a') || (cursor === -1 && key.name === 'space')) {
      if (selected.size === count) selected.clear()
      else for (const option of options) selected.add(option)
    } else if (key.name === 'space') {
      const option = options[cursor]!
      if (selected.has(option)) selected.delete(option)
      else selected.add(option)
    }
  })

  const answer = await prompt.prompt()
  if (isCancel(answer)) throw answer

  // Print after the prompt closes so even results taller than the terminal are retained.
  const result = options.filter((option) => selected.has(option))
  for (const option of result) console.log(`${bar}  ${pc.green(`${bullet} ${label(option.columns)}`)}`)
  if (!result.length) console.log(`${bar}  ${pc.gray('None')}`)
  return result.map((option) => option.value)
}
