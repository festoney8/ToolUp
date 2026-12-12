import isWsl from 'is-wsl'
import stripAnsi from 'strip-ansi'

export function cleanPath(path: string, wsl = isWsl) {
  return wsl
    ? path
        .split(':')
        .filter((part) => !/^\/mnt\/[a-z](?:\/|$)/i.test(part))
        .join(':')
    : path
}

export function tryJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

export function jsonOutput(output: string): unknown {
  const text = stripAnsi(output).trim()
  const whole = tryJson(text)
  if (whole !== undefined) return whole
  const lines = text.split(/\r?\n/)
  let start = -1
  let depth = 0
  for (const [i, line] of lines.entries()) {
    if (depth === 0) {
      const value = tryJson(line)
      if (value !== undefined) return value
      start = i
    }
    if (/^(?:\{|\[)\s*$/.test(line)) depth++
    if (!depth || !/^(?:\}|\])\s*,?\s*$/.test(line)) continue
    depth--
    if (depth === 0) {
      const block = tryJson(lines.slice(start, i + 1).join('\n'))
      if (block !== undefined) return block
    }
  }
  throw new SyntaxError('Expected JSON output')
}
