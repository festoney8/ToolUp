import type { Logger } from 'pino'
import type { Run } from '../process'
import type { Version } from '../versions'
import type { Config } from '../config'

export interface Context {
  run: Run
  config: Config
  log?: Logger
  signal?: AbortSignal
}

export interface Environment {
  supported: boolean
  version?: Version
  managed?: boolean
  binstall?: boolean
}

export interface Tool {
  /** Stable lookup key if the manager normalizes package names. */
  id?: string
  name: string
  current: Version
}

export type Candidate<T extends Tool = Tool> = T & { latest: Version }

export interface UpdateResult {
  success: boolean
  manual?: boolean
}

export interface Manager<T extends Tool = Tool> {
  readonly name: string
  probe(): Promise<Environment>
  list(): Promise<T[]>
  checkUpdates(packages: T[]): Promise<Candidate<T>[]>
  update(candidate: Candidate<T>): Promise<UpdateResult>
}
