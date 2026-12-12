import { writeFileSync, symlinkSync } from 'node:fs'
export function javascript({ manager: m, version, scenario: s, env, data, mkdir, path, run, prep, exec, probe }) {
  const npm = m === 'npm',
    bun = m === 'bun'
  if (npm)
    Object.assign(env, {
      NPM_CONFIG_PREFIX: mkdir('prefix'),
      NPM_CONFIG_YES: 'true',
      NPM_CONFIG_PROGRESS: 'false',
      NPM_CONFIG_FUND: 'false',
      NPM_CONFIG_UPDATE_NOTIFIER: 'false',
      NPM_CONFIG_COLOR: 'false',
      NPM_CONFIG_FETCH_RETRIES: '0',
    })
  else if (bun) Object.assign(env, { BUN_INSTALL: mkdir('bun'), CI: '1', NO_COLOR: '1', DO_NOT_TRACK: '1' })
  else Object.assign(env, { PNPM_HOME: mkdir('pnpm'), PATH: `${mkdir('pnpm/bin')}:${env.PATH}`, NO_COLOR: '1' })
  probe(m, '--version')
  if (s === 'unsupported-version') return
  const list = (op) =>
    run(op, m, ...(npm ? ['ls', '-g', '--depth=0', '--json'] : bun ? ['pm', 'ls', '-g'] : ['list', '-g', '--json']))
  const check = () => run('checkUpdates', m, 'outdated', '-g', ...(npm ? ['--json'] : bun ? [] : ['--format', 'json']))
  const trust = s.includes('trusted') && !s.includes('untrusted'),
    latest = s.includes('ignored') || s === 'builds',
    allow = s === 'scripts-enabled'
  if (!npm) data.config.ignoreVersionRange = latest
  if (bun) data.config.trustLifecycleScripts = trust
  if (npm && parseInt(version) >= 12) data.config.allowLifecycleScripts = allow
  const scripts = s === 'builds' || s.startsWith('scripts') || s.includes('trust')
  const tool = scripts ? 'esbuild' : 'semver'
  if (npm && s === 'empty') mkdir('prefix/lib')
  const packages = ['empty', 'missing-prefix'].includes(s)
    ? []
    : s === 'up-to-date'
      ? ['semver@latest']
      : s === 'mixed'
        ? ['semver@6.3.1', '@types/ms@0.7.34', 'yarn@1.22.19', 'my-zod@npm:zod@3.22.4']
        : scripts
          ? ['esbuild@0.27.0']
          : ['semver@6.3.1']
  if (s === 'mixed') {
    mkdir('local')
    writeFileSync(path('local/package.json'), JSON.stringify({ name: 'local-tool', version: '1.0.0' }))
    packages.push(path('local'))
  }
  data.packages = packages
  if (packages.length) prep(m, npm ? 'install' : 'add', '-g', ...packages)
  if (s === 'problems') {
    symlinkSync(path('absent'), path('prefix/lib/node_modules/dangling'))
    writeFileSync(
      path('prefix/lib/package.json'),
      JSON.stringify({ name: 'lib', version: '1.0.0', dependencies: { broken: '2.0.0', absent: '1.0.0' } }),
    )
    mkdir('prefix/lib/node_modules/broken')
    writeFileSync(
      path('prefix/lib/node_modules/broken/package.json'),
      JSON.stringify({ name: 'broken', version: '1.0.0', dependencies: { absent: '1.0.0' } }),
    )
    mkdir('prefix/lib/node_modules/invalid')
    writeFileSync(path('prefix/lib/node_modules/invalid/package.json'), '{')
    mkdir('prefix/lib/node_modules/unversioned')
    writeFileSync(path('prefix/lib/node_modules/unversioned/package.json'), JSON.stringify({ name: 'unversioned' }))
  }
  if (s === 'query-failed') env.NPM_CONFIG_REGISTRY = 'http://127.0.0.1:1/'
  list('list')
  check()
  if (['empty', 'missing-prefix', 'mixed', 'problems', 'up-to-date', 'query-failed'].includes(s)) return
  if (s === 'update-failed') env.NPM_CONFIG_REGISTRY = 'http://127.0.0.1:1/'
  exec(
    'update',
    [
      m,
      'update',
      ...(m === 'pnpm' ? ['--reporter=ndjson'] : []),
      '-g',
      ...(latest ? ['--latest'] : []),
      ...(trust ? ['--trust'] : []),
      tool,
    ],
    allow ? { npm_config_dangerously_allow_all_scripts: 'true' } : {},
  )
  list('recheck')
}
