import type { Version } from '../versions/index.ts'

interface PackageVersionSchemes {
  bun: 'semver'
  cargo: 'semver'
  dotnet: 'nuget'
  go: 'semver'
  npm: 'semver'
  pip: 'pep440'
  pipx: 'pep440'
  pnpm: 'semver'
  uv: 'pep440'
}

export type PackageManagerName = keyof PackageVersionSchemes

type PackageVersion<M extends PackageManagerName> = Version<PackageVersionSchemes[M]>
type ProbeVersion<M extends PackageManagerName> = M extends 'go' ? Version<'go'> : PackageVersion<M>

interface GoPackagePaths {
  readonly modulePath: string
  readonly mainPackagePath: string
}

export type Package<M extends PackageManagerName = PackageManagerName> = {
  [Manager in M]: {
    readonly manager: Manager
    readonly id: string
    readonly name: string
    readonly current: PackageVersion<Manager>
  } & (Manager extends 'go' ? GoPackagePaths : unknown)
}[M]

export type UpdateCandidate<M extends PackageManagerName = PackageManagerName> = {
  [Manager in M]: {
    readonly package: Package<Manager>
    readonly latest: PackageVersion<Manager>
  }
}[M]

export type ProbeResult<M extends PackageManagerName = PackageManagerName> =
  | { readonly supported: true; readonly version: ProbeVersion<M> }
  | { readonly supported: false; readonly version: ProbeVersion<M> | undefined }

export interface UpdateResult {
  readonly success: boolean
  readonly message: string
}

export interface PackageManager<M extends PackageManagerName> {
  probe: () => Promise<ProbeResult<M>>
  list: () => Promise<readonly Package<M>[]>
  checkUpdates: (packages: readonly Package<M>[]) => Promise<readonly UpdateCandidate<M>[]>
  update: (candidate: UpdateCandidate<M>) => Promise<UpdateResult>
}
