#!/usr/bin/env node

import { spawn, spawnSync } from 'node:child_process'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export const MANAGER_ORDER = ['npm', 'pnpm', 'bun', 'pip', 'pipx', 'uv', 'go', 'cargo', 'dotnet']

export const MANAGERS = [
  {
    name: 'npm',
    packages: [
      { name: 'sharp', spec: 'sharp@0.33.5', version: '0.33.5', commands: [] },
      {
        name: 'prettier',
        spec: 'prettier@3.6.2',
        version: '3.6.2',
        commands: ['prettier'],
      },
      { name: 'rimraf', spec: 'rimraf@5.0.10', version: '5.0.10', commands: ['rimraf'] },
      { name: '@types/ms', spec: '@types/ms@0.7.31', version: '0.7.31', commands: [] },
    ],
  },
  {
    name: 'pnpm',
    packages: [
      {
        name: 'typescript',
        spec: 'typescript@5.9.3',
        version: '5.9.3',
        commands: ['tsc', 'tsserver'],
      },
      {
        name: '@parcel/watcher',
        spec: '@parcel/watcher@2.5.1',
        version: '2.5.1',
        commands: [],
      },
      { name: 'axios', spec: 'axios@1.7.9', version: '1.7.9', commands: [] },
      { name: 'yargs', spec: 'yargs@17.7.2', version: '17.7.2', commands: ['yargs'] },
    ],
  },
  {
    name: 'bun',
    packages: [
      {
        name: 'esbuild',
        spec: 'esbuild@0.27.0',
        version: '0.27.0',
        commands: ['esbuild'],
      },
      {
        name: '@biomejs/biome',
        spec: '@biomejs/biome@1.9.4',
        version: '1.9.4',
        commands: ['biome'],
      },
      { name: 'semver', spec: 'semver@6.3.1', version: '6.3.1', commands: ['semver'] },
      { name: 'tsx', spec: 'tsx@4.19.0', version: '4.19.0', commands: ['tsx'] },
    ],
  },
  {
    name: 'pip',
    packages: [
      {
        name: 'pyflakes',
        spec: 'pyflakes==3.2.0',
        version: '3.2.0',
        commands: ['pyflakes'],
      },
      { name: 'click', spec: 'click==8.1.7', version: '8.1.7', commands: [] },
      { name: 'flake8', spec: 'flake8==7.1.1', version: '7.1.1', commands: ['flake8'] },
      {
        name: 'pytest',
        spec: 'pytest==8.2.0',
        version: '8.2.0',
        commands: ['pytest', 'py.test'],
      },
    ],
  },
  {
    name: 'pipx',
    packages: [
      { name: 'cowsay', spec: 'cowsay==5.0', version: '5.0', commands: ['cowsay'] },
      {
        name: 'black',
        spec: 'black==23.12.1',
        version: '23.12.1',
        commands: ['black', 'blackd'],
      },
      {
        name: 'mypy',
        spec: 'mypy==1.11.2',
        version: '1.11.2',
        commands: ['dmypy', 'mypy', 'mypyc', 'stubgen', 'stubtest'],
      },
      {
        name: 'pylint',
        spec: 'pylint==3.2.7',
        version: '3.2.7',
        commands: ['pylint', 'pylint-config', 'pyreverse', 'symilar'],
      },
    ],
  },
  {
    name: 'uv',
    packages: [
      {
        name: 'pygments',
        spec: 'pygments>=2.18,<2.20',
        version: '>=2.18,<2.20',
        commands: ['pygmentize'],
      },
      { name: 'ruff', spec: 'ruff==0.5.0', version: '0.5.0', commands: ['ruff'] },
      { name: 'ty', spec: 'ty==0.0.107', version: '0.0.107', commands: ['ty'] },
      {
        name: 'httpie',
        spec: 'httpie==3.2.2',
        version: '3.2.2',
        commands: ['http', 'httpie', 'https'],
      },
    ],
  },
  {
    name: 'go',
    packages: [
      {
        name: 'github.com/go-delve/delve/cmd/dlv',
        spec: 'github.com/go-delve/delve/cmd/dlv@v1.24.0',
        version: 'v1.24.0',
        commands: ['dlv'],
      },
      {
        name: 'golang.org/x/tools/cmd/stringer',
        spec: 'golang.org/x/tools/cmd/stringer@v0.28.0',
        version: 'v0.28.0',
        commands: ['stringer'],
      },
      {
        name: 'github.com/josharian/impl',
        spec: 'github.com/josharian/impl@v1.4.0',
        version: 'v1.4.0',
        commands: ['impl'],
      },
      {
        name: 'github.com/air-verse/air',
        spec: 'github.com/air-verse/air@v1.61.7',
        version: 'v1.61.7',
        commands: ['air'],
      },
    ],
  },
  {
    name: 'cargo',
    packages: [
      { name: 'ripgrep', spec: 'ripgrep@14.1.0', version: '14.1.0', commands: ['rg'] },
      { name: 'fd-find', spec: 'fd-find@9.0.0', version: '9.0.0', commands: ['fd'] },
      { name: 'tokei', spec: 'tokei@12.1.2', version: '12.1.2', commands: ['tokei'] },
      {
        name: 'starship',
        spec: 'starship@1.20.1',
        version: '1.20.1',
        commands: ['starship'],
      },
    ],
  },
  {
    name: 'dotnet',
    packages: [
      {
        name: 'dotnet-ef',
        spec: 'dotnet-ef@8.0.0',
        version: '8.0.0',
        commands: ['dotnet-ef'],
      },
      {
        name: 'dotnet-counters',
        spec: 'dotnet-counters@8.0.532401',
        version: '8.0.532401',
        commands: ['dotnet-counters'],
      },
      {
        name: 'dotnet-reportgenerator-globaltool',
        spec: 'dotnet-reportgenerator-globaltool@5.3.11',
        version: '5.3.11',
        commands: ['reportgenerator'],
      },
      {
        name: 'dotnet-serve',
        spec: 'dotnet-serve@1.10.190',
        version: '1.10.190',
        commands: ['dotnet-serve'],
      },
    ],
  },
]

const COMMON_ENV = {
  npm: {
    NPM_CONFIG_YES: 'true',
    NPM_CONFIG_PROGRESS: 'false',
    NPM_CONFIG_FUND: 'false',
    NPM_CONFIG_UPDATE_NOTIFIER: 'false',
    NPM_CONFIG_COLOR: 'false',
  },
  pnpm: { CI: '1', NO_COLOR: '1' },
  bun: { CI: '1', NO_COLOR: '1', DO_NOT_TRACK: '1' },
  pip: {
    PIP_NO_INPUT: '1',
    PIP_NO_COLOR: '1',
    PIP_DISABLE_PIP_VERSION_CHECK: '1',
    PIP_PROGRESS_BAR: 'off',
    PIP_BREAK_SYSTEM_PACKAGES: '1',
  },
  pipx: { PIPX_USE_EMOJI: '0' },
  uv: { UV_NO_PROGRESS: '1', NO_COLOR: '1' },
  go: { GOTOOLCHAIN: 'local' },
  cargo: { CARGO_TERM_COLOR: 'never', CARGO_TERM_PROGRESS_WHEN: 'never', CARGO_TERM_UNICODE: 'false' },
  dotnet: {
    DOTNET_NOLOGO: '1',
    DOTNET_CLI_UI_LANGUAGE: 'en',
    DOTNET_CLI_TELEMETRY_OPTOUT: '1',
    NO_COLOR: '1',
  },
}

function unique(values) {
  return [...new Set(values)]
}

export function parseArgs(argv) {
  const managerValues = []
  let dryRun = false

  for (let index = 0; index < argv.length; index++) {
    const argument = argv[index]
    if (argument === '--dry-run') {
      dryRun = true
      continue
    }
    if (argument === '--managers' || argument.startsWith('--managers=')) {
      const value = argument === '--managers' ? argv[++index] : argument.slice('--managers='.length)
      if (!value || value.startsWith('-')) throw new Error('--managers requires a value')
      const names = value
        .split(',')
        .map((name) => name.trim())
        .filter(Boolean)
      if (!names.length) throw new Error('--managers requires a value')
      managerValues.push(...names)
      continue
    }
    if (argument.startsWith('-')) throw new Error(`Unknown option: ${argument}`)
    throw new Error(`Unknown argument: ${argument}`)
  }

  return { managers: managerValues.length ? unique(managerValues) : undefined, dryRun }
}

export function selectManagers(requested) {
  const names = unique(requested.map((name) => name.toLowerCase()))
  const known = new Set(MANAGER_ORDER)
  for (const name of names) {
    if (name !== 'all' && !known.has(name)) throw new Error(`Unknown manager: ${name}`)
  }
  if (names.includes('all')) return MANAGERS
  return MANAGERS.filter((manager) => names.includes(manager.name))
}

export function validateMatrix(managers = MANAGERS) {
  const managerNames = new Set()
  const packageNames = new Set()
  const commands = new Set()

  for (const manager of managers) {
    if (managerNames.has(manager.name)) throw new Error(`Duplicate manager: ${manager.name}`)
    managerNames.add(manager.name)
    if (manager.packages.length !== 4) throw new Error(`${manager.name} must define exactly 4 packages`)

    for (const pkg of manager.packages) {
      const packageName = pkg.name.trim().toLowerCase()
      if (!packageName || !pkg.spec || !pkg.version) throw new Error(`Invalid package in ${manager.name}`)
      if (packageNames.has(packageName)) throw new Error(`Duplicate package: ${pkg.name}`)
      packageNames.add(packageName)

      for (const command of pkg.commands) {
        const commandName = command.trim().toLowerCase()
        if (!commandName) throw new Error(`Invalid command for package: ${pkg.name}`)
        if (commands.has(commandName)) throw new Error(`Duplicate command: ${command}`)
        commands.add(commandName)
      }
    }
  }
}

export function buildInstallCommand(manager, pkg, options = {}) {
  const env = COMMON_ENV[manager.name]
  let command = manager.name
  let args

  switch (manager.name) {
    case 'npm':
      args = ['install', '--global', pkg.spec]
      break
    case 'pnpm':
      args = ['add', '--global', pkg.spec]
      break
    case 'bun':
      args = ['add', '--global', pkg.spec]
      break
    case 'pip':
      command = options.python ?? (process.platform === 'win32' ? 'python' : 'python3')
      args = [
        ...(options.pythonPrefix ?? []),
        '-m',
        'pip',
        'install',
        '--upgrade',
        ...(options.user ? ['--user'] : []),
        pkg.spec,
      ]
      break
    case 'pipx':
      args = ['install', '--force', '--upgrade', pkg.spec]
      break
    case 'uv':
      args = ['tool', 'install', '--force', '--no-progress', pkg.spec]
      break
    case 'go':
      args = ['install', pkg.spec]
      break
    case 'cargo':
      args = options.binstall
        ? ['binstall', '--no-confirm', '--force', `${pkg.name}@${pkg.version}`]
        : ['install', '--force', pkg.name, '--version', pkg.version]
      break
    case 'dotnet':
      args =
        (options.dotnetInstalled ?? options.installed?.has(pkg.name.toLowerCase()))
          ? ['tool', 'update', '--global', '--allow-downgrade', '--version', pkg.version, pkg.name]
          : ['tool', 'install', '--global', '--version', pkg.version, pkg.name]
      break
    default:
      throw new Error(`Unsupported manager: ${manager.name}`)
  }

  return { command, args, env }
}

function execute(command, args, env) {
  return new Promise((resolvePromise) => {
    let settled = false
    const finish = (code) => {
      if (settled) return
      settled = true
      resolvePromise(code)
    }
    const child = spawn(command, args, {
      env: { ...process.env, ...env },
      stdio: 'ignore',
      windowsHide: true,
    })
    child.on('error', () => finish(1))
    child.on('close', (code) => finish(code ?? 1))
  })
}

function probe(command, args, env, capture = false) {
  const result = spawnSync(command, args, {
    env: { ...process.env, ...env },
    encoding: 'utf8',
    stdio: capture ? 'pipe' : 'ignore',
    timeout: 30_000,
    windowsHide: true,
  })
  return { ok: result.status === 0, stdout: result.stdout ?? '' }
}

function pipProbe() {
  const candidates =
    process.platform === 'win32'
      ? [
          { command: 'python', prefix: [] },
          { command: 'py', prefix: ['-3'] },
        ]
      : [
          { command: 'python3', prefix: [] },
          { command: 'python', prefix: [] },
        ]

  for (const candidate of candidates) {
    if (!probe(candidate.command, [...candidate.prefix, '-m', 'pip', '--version'], COMMON_ENV.pip).ok) continue
    const base = probe(
      candidate.command,
      [...candidate.prefix, '-c', "import sys; print('base' if sys.prefix == sys.base_prefix else 'venv')"],
      COMMON_ENV.pip,
      true,
    )
    return {
      available: true,
      python: candidate.command,
      pythonPrefix: candidate.prefix,
      user: base.ok && base.stdout.trim() === 'base',
    }
  }
  return { available: false }
}

function dotnetInstalledTools() {
  const result = probe('dotnet', ['tool', 'list', '--global'], COMMON_ENV.dotnet, true)
  if (!result.ok) return new Set()

  const tools = new Set()
  const text = result.stdout.trim()
  if (text.startsWith('{')) {
    try {
      const data = JSON.parse(text)
      for (const tool of data.data ?? []) tools.add(String(tool.packageId).toLowerCase())
      return tools
    } catch {
      // Fall back to the table format used by older SDKs.
    }
  }

  for (const line of text.split(/\r?\n/)) {
    const name = line.trim().split(/\s+/)[0]
    if (!name || /^-+$/.test(name)) continue
    tools.add(name.toLowerCase())
  }
  return tools
}

function probeManager(manager) {
  switch (manager.name) {
    case 'npm':
      return { available: probe('npm', ['--version'], COMMON_ENV.npm).ok }
    case 'pnpm':
      return { available: probe('pnpm', ['--version'], COMMON_ENV.pnpm).ok }
    case 'bun':
      return { available: probe('bun', ['--version'], COMMON_ENV.bun).ok }
    case 'pip':
      return pipProbe()
    case 'pipx':
      return { available: probe('pipx', ['--version'], COMMON_ENV.pipx).ok }
    case 'uv':
      return { available: probe('uv', ['self', 'version', '--short'], COMMON_ENV.uv).ok }
    case 'go':
      return { available: probe('go', ['env', 'GOVERSION'], COMMON_ENV.go).ok }
    case 'cargo': {
      if (!probe('cargo', ['--version'], COMMON_ENV.cargo).ok) return { available: false }
      const binstall = probe('cargo', ['binstall', '-h'], COMMON_ENV.cargo).ok
      return { available: true, binstall }
    }
    case 'dotnet': {
      const available = probe('dotnet', ['tool', '-h'], COMMON_ENV.dotnet).ok
      return available ? { available: true, installed: dotnetInstalledTools() } : { available: false }
    }
    default:
      return { available: false }
  }
}

export function resultLine(manager, spec, success) {
  return `${manager} install ${spec}: ${success ? '\x1b[92mOK\x1b[0m' : '\x1b[91mFAILED\x1b[0m'}`
}

export function rawCommand({ command, args }) {
  return [command, ...args].join(' ')
}

export async function main(argv = process.argv.slice(2)) {
  let options
  try {
    options = parseArgs(argv)
    validateMatrix()
  } catch {
    return 2
  }

  const requested = options.managers
  let selected
  try {
    selected = requested ? selectManagers(requested) : MANAGERS
  } catch {
    return 2
  }

  const probes = new Map()
  for (const manager of selected) {
    try {
      probes.set(manager.name, probeManager(manager))
    } catch {
      probes.set(manager.name, { available: false })
    }
  }

  if (!requested) {
    selected = selected.filter((manager) => probes.get(manager.name)?.available)
  }

  if (!selected.length) return 1

  let failed = false
  for (const manager of selected) {
    const managerProbe = probes.get(manager.name)
    if (!managerProbe?.available) {
      if (!options.dryRun) {
        for (const pkg of manager.packages) console.log(resultLine(manager.name, pkg.spec, false))
      }
      failed = true
      continue
    }

    for (const pkg of manager.packages) {
      let success
      try {
        const planned = buildInstallCommand(manager, pkg, managerProbe)
        if (options.dryRun) {
          console.log(`[dry run] ${rawCommand(planned)}`)
          continue
        }
        success = (await execute(planned.command, planned.args, planned.env)) === 0
      } catch {
        success = false
      }
      console.log(resultLine(manager.name, pkg.spec, success))
      if (!success) failed = true
    }
  }

  return failed ? 1 : 0
}

const entry = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : undefined
if (entry === import.meta.url) process.exitCode = await main()
