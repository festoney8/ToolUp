import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { strict as assert } from 'node:assert'

// 旧 Cargo 不支持 sparse，用本地 registry 避免克隆整个历史索引。
function registry({ prep, mkdir, path }) {
  const dir = mkdir('registry'),
    index = mkdir('registry/index/to/ol')
  writeFileSync(
    path('cargo/config'),
    `[source.crates-io]\nreplace-with = "local"\n[source.local]\nlocal-registry = "${dir}"\n`,
  )
  const rows = []
  for (const v of ['1.0.0', '1.1.0']) {
    const name = 'toolup-fixture',
      folder = name + '-' + v
    mkdir(folder + '/src/bin')
    writeFileSync(path(folder + '/Cargo.toml'), `[package]\nname="${name}"\nversion="${v}"\nauthors=["ToolUp"]\n`)
    for (const file of ['one', 'two']) writeFileSync(path(folder + '/src/bin/' + file + '.rs'), 'fn main() {}\n')
    const file = dir + '/' + folder + '.crate'
    prep('tar', 'czf', file, '-C', path('.'), folder)
    rows.push(
      JSON.stringify({
        name,
        vers: v,
        deps: [],
        cksum: createHash('sha256').update(readFileSync(file)).digest('hex'),
        features: {},
        yanked: false,
      }),
    )
  }
  writeFileSync(index + '/toolup-fixture', rows.join('\n') + '\n')
}
async function request({ data, save }, key) {
  const url = 'https://index.crates.io/' + key
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) })
  assert([200, 404].includes(response.status))
  const body = save('output/' + key.split('/').at(-1) + '.body', Buffer.from(await response.arrayBuffer()))
  data.requests ??= []
  data.requests.push({ operation: 'checkUpdates', method: 'GET', url, status: response.status, body })
}
export async function cargo(ctx) {
  const { version, scenario: s, env, data, link, mkdir, path, run, prep, probe } = ctx
  const fast = s === 'binstall',
    minor = Number(version.split('.')[1]),
    useLocalRegistry = s === 'basic'
  Object.assign(env, {
    CARGO_HOME: mkdir('cargo'),
    CARGO_TERM_COLOR: 'never',
    CARGO_TERM_PROGRESS_WHEN: 'never',
    CARGO_TERM_UNICODE: 'false',
    CARGO_PROFILE_RELEASE_OPT_LEVEL: '0',
    CARGO_BUILD_JOBS: '2',
  })
  link('rustc', process.env.RUSTC_EXE)
  if (fast) link('cargo-binstall', process.env.BINSTALL_EXE)
  probe('cargo', '--version')
  if (s === 'unsupported-version') return
  run('probe', 'cargo', 'binstall', '-h')
  data.config.useBinstall = fast
  const list = (op) => run(op, 'cargo', 'install', '--list')
  if (s === 'empty') {
    list('list')
    return
  }
  if (s === 'index') {
    for (const key of ['1/a', '2/rg', '3/l/log', 'se/mv/semver', 'to/ol/toolup-missing-crate-202612'])
      await request(ctx, key)
    return
  }
  if (useLocalRegistry) registry(ctx)
  const name = useLocalRegistry ? 'toolup-fixture' : 'ripgrep',
    target = useLocalRegistry ? '1.1.0' : '16.0.0',
    initial = s === 'up-to-date' ? target : useLocalRegistry ? '1.0.0' : '13.0.0'
  data.packages = [name + '@' + initial]
  prep('cargo', 'install', name, '--version', initial)
  if (s === 'mixed') {
    const local = mkdir('local')
    mkdir('local/src')
    writeFileSync(path('local/Cargo.toml'), '[package]\nname="path-tool"\nversion="1.0.0"\n')
    writeFileSync(path('local/src/main.rs'), 'fn main() {}\n')
    prep('cargo', 'install', '--path', local)
    writeFileSync(path('local/Cargo.toml'), '[package]\nname="git-tool"\nversion="1.0.0"\n')
    prep('git', 'init', local)
    prep('git', '-C', local, 'add', 'Cargo.toml', 'src')
    prep(
      'git',
      '-C',
      local,
      '-c',
      'user.name=Fixture',
      '-c',
      'user.email=fixture@example.invalid',
      'commit',
      '-m',
      'fixture',
    )
    prep('cargo', 'install', '--git', 'file://' + local)
  }
  list('list')
  if (!useLocalRegistry) await request(ctx, 'ri/pg/ripgrep')
  if (s === 'up-to-date' || s === 'mixed') return
  run(
    'update',
    'cargo',
    fast ? 'binstall' : 'install',
    ...(minor >= 51 && minor <= 99 ? ['--locked'] : []),
    name,
    '--version',
    target,
  )
  list('recheck')
}
