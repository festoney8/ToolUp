export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

export interface AppConfig {
  readonly logLevel: LogLevel
  readonly bun: {
    readonly ignoreVersionRange: boolean
    readonly trustLifecycleScripts: boolean
  }
  readonly go: {
    readonly allowToolchainDownload: boolean
  }
  readonly npm: {
    readonly allowLifecycleScripts: boolean
  }
  readonly pip: {
    readonly breakSystemPackages: boolean
  }
  readonly pnpm: {
    readonly ignoreVersionRange: boolean
  }
  readonly uv: {
    readonly ignoreVersionRange: boolean
  }
}

export const defaultAppConfig: AppConfig = {
  logLevel: 'info',
  bun: { ignoreVersionRange: false, trustLifecycleScripts: false },
  go: { allowToolchainDownload: false },
  npm: { allowLifecycleScripts: false },
  pip: { breakSystemPackages: false },
  pnpm: { ignoreVersionRange: false },
  uv: { ignoreVersionRange: false },
}
