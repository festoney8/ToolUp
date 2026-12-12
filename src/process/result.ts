import type { Result } from './index'

export function stdout(result: Result) {
  if (result.exitCode !== 0) throw new Error(result.stderr.trim() || `Exit code ${result.exitCode}`)
  return result.stdout
}

export async function probeOutput(command: Promise<Result>) {
  try {
    const result = await command
    if (result.exitCode === 0) return result.stdout.trim()
  } catch (error) {
    if (!(error instanceof Error && 'code' in error && error.code === 'ENOENT')) throw error
  }
}
