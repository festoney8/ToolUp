import { it, expect } from 'vitest'
import { jsonOutput, cleanPath } from './index'

it('reads JSON around warnings and terminal escapes', () => {
  expect(jsonOutput('warn\n\x1b[33m{"key":2}\x1b[0m\nmore')).toEqual({ key: 2 })
  expect(jsonOutput('warn\n[\n {"x":"["}\n]\nmore')).toEqual([{ x: '[' }])
  expect(() => jsonOutput('warn\n{')).toThrow()
})

it('only removes Windows mounts in WSL', () => {
  const path = '/bin:/mnt/c/X:/mnt/d:/mnt/data:/opt'
  expect(cleanPath(path, true)).toBe('/bin:/mnt/data:/opt')
  expect(cleanPath(path, false)).toBe(path)
})

it('keeps nested unindented JSON intact in noisy output', () => {
  expect(jsonOutput('warning\n[\n{\n"key":2\n}\n]\nwarning')).toEqual([{ key: 2 }])
})
