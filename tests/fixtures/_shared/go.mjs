import { writeFileSync, readdirSync, copyFileSync } from 'node:fs'
export function go({ version, scenario: s, env, data, mkdir, path, run, prep, probe }) {
  const modern = Number(version.split('.')[1]) >= 25
  Object.assign(env, {
    GOFLAGS: '-modcacherw',
    GOPATH: mkdir('gopath'),
    GOENV: 'off',
    GOCACHE: mkdir('build'),
    GOTOOLCHAIN: 'local',
    GOMAXPROCS: '3',
  })
  probe('go', 'env', 'GOVERSION')
  if (s === 'unsupported-version') return
  const bin = mkdir('gopath/bin')
  if (s !== 'mixed') env.GOBIN = bin
  if (!run('list', 'go', 'env', 'GOBIN')) run('list', 'go', 'env', 'GOPATH')
  const toolchain = s.startsWith('toolchain'),
    mod = toolchain ? 'golang.org/x/tools' : 'golang.org/x/example',
    name = toolchain ? 'stringer' : 'hello'
  const main = mod + (toolchain ? '/cmd/stringer' : '/hello')
  const initial = s === 'up-to-date' ? 'latest' : toolchain ? 'v0.20.0' : 'v0.0.0-20220412213650-2e68773dfca0'
  if (s !== 'empty') {
    data.packages = [main + '@' + initial]
    prep('go', 'install', ...data.packages)
  }
  if (s === 'mixed') {
    copyFileSync('/bin/true', bin + '/other')
    writeFileSync(path('main.go'), 'package main\nfunc main() {}\n')
    prep('go', 'build', '-o', bin + '/dev', path('main.go'))
    mkdir('dev')
    writeFileSync(path('dev/go.mod'), 'module example.org/dev\ngo 1.18\n')
    writeFileSync(path('dev/main.go'), 'package main\nfunc main() {}\n')
    prep('go', '-C', path('dev'), 'build', '-o', bin + '/local', '.')
  }
  data.files = readdirSync(bin)
  const info = (op, file) => run(op, 'go', 'version', '-m', ...(modern ? ['-json'] : []), bin + '/' + file)
  for (const f of data.files) info('list', f)
  if (s === 'empty') return
  data.config.autoToolchain = s === 'toolchain-auto'
  if (data.config.autoToolchain) env.GOTOOLCHAIN = 'auto'
  run('checkUpdates', 'go', 'list', '-m', '-json', (s === 'up-to-date' ? main : mod) + '@latest')
  if (['basic', 'toolchain-auto'].includes(s)) {
    run('update', 'go', 'install', main + '@latest')
    info('recheck', name)
  }
}
