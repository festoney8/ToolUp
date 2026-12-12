import pLimit from 'p-limit'
import type { Version } from '../versions'
import type { Candidate, Context, Environment, Manager, Tool, UpdateResult } from '../package-managers/types'

export interface Scan {
  manager: Manager
  order: number
  environment: Environment
  packages: Tool[]
  status: 'success' | 'failed' | 'unsupported'
  error?: unknown
}

export type Selection = Candidate & { manager: Manager; order: number }

export interface Check {
  manager: Manager
  candidates: Selection[]
  status: 'success' | 'failed' | 'skipped'
  error?: unknown
  reason?: string
}

interface Attempt {
  tool: Selection
  result: UpdateResult
}

interface UpgradeProgress {
  start(tool: Selection): void
  finish(result: UpdateResult): void
}

export type Workflow = ReturnType<typeof workflow>
export type Report = Awaited<ReturnType<Workflow['upgrade']>>

const byPackage = (a: Selection, b: Selection) => a.order - b.order || a.name.localeCompare(b.name)

export function workflow({ config, signal, log }: Pick<Context, 'config' | 'signal' | 'log'>) {
  const limit = pLimit(4)

  async function scan(managers: Manager[]) {
    return limit.map(managers, async (manager, order): Promise<Scan> => {
      signal?.throwIfAborted()
      let environment: Environment = { supported: false }
      try {
        environment = await manager.probe()
        if (!environment.supported) return { manager, order, environment, status: 'unsupported', packages: [] }
        signal?.throwIfAborted()
        const packages = await manager.list()
        return { manager, order, environment, status: 'success', packages }
      } catch (error) {
        signal?.throwIfAborted()
        log?.warn({ err: error, manager: manager.name }, 'Scan failed')
        return { manager, order, environment, status: 'failed', packages: [], error }
      }
    })
  }

  async function check(scans: Scan[], onChecked?: (result: Check) => void) {
    return limit.map(scans, async ({ manager, order, packages, environment, status }) => {
      signal?.throwIfAborted()
      let result: Check
      if (status !== 'success' || !packages.length) {
        result = { manager, status: 'skipped', reason: 'No available tools', candidates: [] }
      } else if (environment.managed && !config.pip.breakSystemPackages) {
        result = {
          manager,
          status: 'skipped',
          reason: 'Externally managed Python environment (PEP 668)',
          candidates: [],
        }
      } else {
        try {
          const updates = await manager.checkUpdates(packages)
          const candidates = updates.map((tool) => ({ ...tool, manager, order })).sort(byPackage)
          result = { manager, status: 'success', candidates }
        } catch (error) {
          signal?.throwIfAborted()
          log?.warn({ err: error, manager: manager.name }, 'Update check failed')
          result = { manager, status: 'failed', error, candidates: [] }
        }
      }
      onChecked?.(result)
      return result
    })
  }

  async function upgrade(selected: Selection[], progress?: UpgradeProgress) {
    const attempts: Attempt[] = []
    for (const tool of selected.toSorted(byPackage)) {
      signal?.throwIfAborted()
      progress?.start(tool)
      let result: UpdateResult
      try {
        result = await tool.manager.update(tool)
      } catch (err) {
        signal?.throwIfAborted()
        log?.warn({ err, manager: tool.manager.name, name: tool.name }, 'Update failed')
        result = { success: false }
      }
      signal?.throwIfAborted()
      attempts.push({ tool, result })
      progress?.finish(result)
    }
    return report(attempts)
  }

  async function report(attempts: Attempt[]) {
    const managers = new Set(attempts.map(({ tool }) => tool.manager))
    const rechecked = new Map<Manager, Map<string, Version>>()
    await limit.map(managers, async (manager) => {
      signal?.throwIfAborted()
      try {
        const packages = await manager.list()
        rechecked.set(manager, new Map(packages.map((pkg) => [pkg.id ?? pkg.name, pkg.current])))
      } catch (err) {
        signal?.throwIfAborted()
        log?.warn({ err, manager: manager.name }, 'Recheck failed')
      }
    })
    const summary = { success: 0, failed: 0, manual: 0, belowTarget: 0 }
    const rows = attempts.map(({ tool, result }) => {
      const { manager, name, latest } = tool
      const current = rechecked.get(manager)?.get(tool.id ?? name)
      if (result.success) {
        summary.success++
        if (result.manual) summary.manual++
        if (current && current.compareTo(latest) < 0) summary.belowTarget++
      } else summary.failed++
      return { manager: manager.name, name, current, latest, ...result }
    })
    return { rows, summary }
  }
  return { scan, check, upgrade }
}
