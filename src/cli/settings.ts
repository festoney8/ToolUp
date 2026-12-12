import type { Scan } from '../app/workflow'
import type { Config } from '../config'
import { version } from '../versions'
import type { Option } from './multiselect'

export function settings(scans: Scan[], config: Config) {
  const selected = new Map(scans.map(({ manager, environment }) => [manager.name, environment]))
  const options: Option<() => void>[] = []
  function add(label: string, hint: string, enable: () => void) {
    options.push({ columns: [label], hint, value: enable })
  }

  const npm = selected.get('npm')?.version
  if (npm && npm.compareTo(version('semver', '12.0.0')!) >= 0) {
    add('npm: allow lifecycle scripts', 'allows install scripts', () => {
      config.npm.allowLifecycleScripts = true
    })
  }
  if (selected.has('bun')) {
    add('bun: trust lifecycle scripts', 'adds --trust', () => {
      config.bun.trustLifecycleScripts = true
    })
  }
  if (selected.get('pip')?.managed) {
    add('pip: allow break system packages', 'sets PIP_BREAK_SYSTEM_PACKAGES=1', () => {
      config.pip.breakSystemPackages = true
    })
  }
  const go = selected.get('go')?.version
  if (go && go.compareTo(version('go', 'go1.21')!) >= 0) {
    add('go: allow toolchain auto download', 'sets GOTOOLCHAIN=auto', () => {
      config.go.autoToolchain = true
    })
  }
  if (selected.get('cargo')?.binstall) {
    add('cargo: use cargo-binstall', 'uses cargo binstall', () => {
      config.cargo.useBinstall = true
    })
  }
  if (selected.has('pnpm')) {
    add('pnpm: ignore specified version range', 'adds --latest', () => {
      config.pnpm.ignoreVersionRange = true
    })
  }
  if (selected.has('bun')) {
    add('bun: ignore specified version range', 'adds --latest', () => {
      config.bun.ignoreVersionRange = true
    })
  }
  if (selected.has('uv')) {
    add('uv: ignore specified version range', 'uses uv tool install --upgrade', () => {
      config.uv.ignoreVersionRange = true
    })
  }
  return options
}
