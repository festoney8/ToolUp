import isUnicodeSupported from 'is-unicode-supported'
import pc from 'picocolors'

const unicode = isUnicodeSupported()

export const bar = pc.gray(unicode ? '│' : '|')
export const barEnd = pc.gray(unicode ? '└' : '+')
export const separator = pc.gray((unicode ? '─' : '-').repeat(36))
export const pointer = pc.cyan(unicode ? '❯' : '>')
export const selectedMark = pc.green(unicode ? '●' : '[+]')
export const emptyMark = pc.gray(unicode ? '○' : '[ ]')
export const moveKeys = unicode ? '↑↓' : 'up/down'
export const upArrow = unicode ? '↑' : '^'
export const downArrow = unicode ? '↓' : 'v'
export const bullet = unicode ? '•' : '*'
export const versionArrow = unicode ? '→' : '->'
export const middleDot = unicode ? '·' : '-'
