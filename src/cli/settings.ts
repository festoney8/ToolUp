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
    add('npm: allow lifecycle scripts', 'allow install scripts', () => {
      config.npm.allowLifecycleScripts = true
    })
  }
  if (selected.has('bun')) {
    add('bun: trust lifecycle scripts', 'use bun update --trust', () => {
      config.bun.trustLifecycleScripts = true
    })
  }
  if (selected.get('pip')?.managed) {
    add('pip: allow break system packages', 'set PIP_BREAK_SYSTEM_PACKAGES=1', () => {
      config.pip.breakSystemPackages = true
    })
  }
  const go = selected.get('go')?.version
  if (go && go.compareTo(version('go', 'go1.21')!) >= 0) {
    add('go: allow auto download', 'set GOTOOLCHAIN=auto', () => {
      config.go.autoToolchain = true
    })
  }
  if (selected.get('cargo')?.binstall) {
    add('cargo: use cargo-binstall', 'use cargo binstall', () => {
      config.cargo.useBinstall = true
    })
  }
  if (selected.has('pnpm')) {
    add('pnpm: ignore version limit', 'use pnpm update --latest', () => {
      config.pnpm.ignoreVersionRange = true
    })
  }
  if (selected.has('bun')) {
    add('bun: ignore version limit', 'use bun update --latest', () => {
      config.bun.ignoreVersionRange = true
    })
  }
  if (selected.has('uv')) {
    add('uv: ignore version limit', 'use uv tool install --upgrade', () => {
      config.uv.ignoreVersionRange = true
    })
  }
  return options
}
