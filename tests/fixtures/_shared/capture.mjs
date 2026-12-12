import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, cpSync, symlinkSync, existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { tmpdir, release } from 'node:os'
import { fileURLToPath } from 'node:url'
import { strict as assert } from 'node:assert'

const quote = (s) => (/^[\w./@:=+-]+$/.test(s) ? s : `'${s.replaceAll("'", "'\\''")}'`)
export async function capture(url, scenarioFn) {
  const dir = dirname(fileURLToPath(url))
  if (resolve(process.argv[1] ?? '') !== fileURLToPath(url)) return
  const [manager, version, scenario] = dir.split('/').slice(-3)
  const root = mkdtempSync(join(tmpdir(), 'tu-'))
  const path = (name) => join(root, name)
  const mkdir = (name) => {
    mkdirSync(path(name), { recursive: true })
    return path(name)
  }
  const bin = mkdir('bin'),
    cwd = mkdir('work'),
    out = mkdir('record')
  mkdir('record/output')
  const env = {
    HOME: mkdir('home'),
    TMPDIR: mkdir('tmp'),
    LANG: 'C.UTF-8',
    PATH: `${bin}:/usr/bin:/bin`,
    XDG_CONFIG_HOME: mkdir('config'),
    XDG_CACHE_HOME: mkdir('cache'),
    XDG_DATA_HOME: mkdir('data'),
  }
  const data = {
    schemaVersion: 1,
    manager,
    version,
    scenario,
    platform: { os: process.platform, arch: process.arch, wsl: /microsoft/i.test(release()) },
    node: process.version,
    config: {},
    packages: [],
    setup: [],
    commands: [],
  }
  const link = (name, target) => {
    assert(target && target.startsWith('/') && existsSync(target), `需要 ${name} 的绝对路径`)
    symlinkSync(target, join(bin, name))
  }
  link('node', process.execPath)
  const save = (file, bytes) => {
    writeFileSync(join(out, file), bytes ?? '')
    return file
  }
  function exec(operation, argv, extra = {}) {
    const [executable, ...args] = argv
    const command = argv.map(quote).join(' ')
    const r = spawnSync(executable, args, {
      cwd,
      env: { ...env, ...extra },
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 180000,
      maxBuffer: 16 * 1024 * 1024,
    })
    if (r.error && r.error.code !== 'ENOENT') throw r.error
    if (!operation) {
      assert.equal(r.status, 0, `${command}\n${r.stderr}\n${r.stdout}`)
      data.setup.push(
        command.replaceAll(process.env.UV_EXE ?? '\0', 'uv').replaceAll(process.env.PYTHON_EXE ?? '\0', 'python-base'),
      )
    } else {
      const id = String(data.commands.length + 1).padStart(2, '0') + '-' + operation
      data.commands.push({
        id,
        operation,
        command,
        executable,
        args,
        cwd: '${ROOT}/work',
        env: { ...env, ...extra },
        stdin: 'ignore',
        exitCode: r.status,
        signal: r.signal,
        error: r.error?.code ?? null,
        stdout: save(`output/${id}.stdout`, r.stdout),
        stderr: save(`output/${id}.stderr`, r.stderr),
      })
    }
    return r.stdout?.toString().trim() ?? ''
  }
  const prep = (...args) => exec(null, args)
  const run = (op, ...args) => exec(op, args)
  const probe = (...args) => {
    const text = run('probe', ...args)
    assert(text.split(/[\s()]/).includes((manager === 'go' ? 'go' : '') + version), `版本不符 ${version}: ${text}`)
  }
  const keep = process.argv.includes('--keep-temp')
  try {
    if (version === 'missing') {
      env.PATH = mkdir('empty')
      for (const name of manager === 'pip' ? ['python3', 'python'] : [manager])
        run(
          'probe',
          name,
          ...(manager === 'dotnet'
            ? ['tool', '-h']
            : manager === 'go'
              ? ['env', 'GOVERSION']
              : manager === 'uv'
                ? ['self', 'version', '--short']
                : ['--version']),
        )
    } else {
      if (manager !== 'pip') link(manager, process.env.FIXTURE_EXE)
      await scenarioFn({ manager, version, scenario, env, data, path, mkdir, link, run, prep, exec, probe, save })
    }
    assert(data.commands.length)
    save('commands.json', JSON.stringify(data, null, 2).replaceAll(root, '${ROOT}') + '\n')
    if (process.argv.includes('--record')) {
      rmSync(join(dir, 'output'), { recursive: true, force: true })
      cpSync(out, dir, { recursive: true })
    } else {
      const preview = mkdtempSync(join(tmpdir(), 'tu-preview-'))
      cpSync(out, preview, { recursive: true })
      console.log(preview)
    }
  } finally {
    if (keep) console.log(root)
    else rmSync(root, { recursive: true, force: true })
  }
}
