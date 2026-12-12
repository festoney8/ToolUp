#!/usr/bin/env node
import { main } from './src/app'

try {
  process.exitCode = await main()
} catch (err) {
  console.error('Could not start ToolUp.', err instanceof Error ? err.message : err)
  process.exitCode = 1
}
