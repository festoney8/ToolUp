import { cpSync, writeFileSync, realpathSync, readdirSync } from 'node:fs'
import { strict as assert } from 'node:assert'
const marker = `import sys, sysconfig, os; print(sys.prefix == sys.base_prefix and os.path.exists(os.path.join(sysconfig.get_path('stdlib'), 'EXTERNALLY-MANAGED')))`
const metadata = `import importlib.metadata as metadata
import json

packages = {
    dist.metadata["Name"]: dist.version
    for dist in metadata.distributions()
    if dist.read_text("direct_url.json") is None
    and (dist.read_text("INSTALLER") or "").strip() == "pip"
    and any(e.group == "console_scripts" for e in dist.entry_points)
}

print(json.dumps(packages))`
function pip({ version, scenario: s, env, data, link, mkdir, path, run, exec, prep }) {
  const base = process.env.PYTHON_EXE
  const py = s === 'python-only' ? 'python' : 'python3'
  Object.assign(env, {
    PIP_NO_INPUT: '1',
    PIP_NO_COLOR: '1',
    PIP_DISABLE_PIP_VERSION_CHECK: '1',
    PIP_PROGRESS_BAR: 'off',
    PYTHONNOUSERSITE: '1',
    PYTHONDONTWRITEBYTECODE: '1',
  })
  if (s === 'python-old') {
    link(py, base)
    run('probe', py, '--version')
    return
  }
  const managed = s.startsWith('managed')
  if (managed) {
    env.PYTHONPATH = mkdir('python/lib/python3.13/dist-packages')
    env.PYTHONHOME = mkdir('python')
    env.PYTHONUSERBASE = mkdir('user')
    delete env.PYTHONNOUSERSITE
    cpSync('/usr/lib/python3.13', path('python/lib/python3.13'), { recursive: true, dereference: true })
    cpSync(realpathSync(base), mkdir('python/bin') + '/python3')
    link(py, path('python/bin/python3'))
    writeFileSync(
      path('python/lib/python3.13/EXTERNALLY-MANAGED'),
      '[externally-managed]\nError=ToolUp temporary Python\n',
    )
  } else {
    prep(process.env.UV_EXE, 'venv', '--python', base, path('venv'))
    env.PATH = path('venv/bin') + ':' + env.PATH
  }
  if (s === 'python-only') {
    const old = env.PATH
    env.PATH = path('bin')
    run('probe', 'python3', '--version')
    env.PATH = old
  }
  run('probe', py, '--version')
  const P = [py, '-m', 'pip']
  if (s === 'no-pip') {
    run('probe', ...P, '--version')
    assert.notEqual(data.commands.at(-1).exitCode, 0)
    return
  }
  if (managed)
    exec(
      null,
      [
        process.env.UV_EXE,
        'pip',
        'install',
        '--target',
        mkdir('python/lib/python3.13/dist-packages'),
        'pip==' + version,
      ],
      { PYTHONHOME: '', PYTHONPATH: '' },
    )
  else prep(process.env.UV_EXE, 'pip', 'install', '--python', path('venv/bin/python'), 'pip==' + version)
  assert.equal(run('probe', ...P, '--version').split(' ')[1], version)
  if (s === 'unsupported-version') return
  if (parseInt(version) >= 23) assert.equal(run('probe', py, '-c', marker), managed ? 'True' : 'False')
  if (managed) {
    data.config.breakSystemPackages = s === 'managed-break'
    if (!data.config.breakSystemPackages) return
  }
  if (!managed) assert.equal(prep(py, '-c', 'import sys; print(sys.prefix)'), path('venv'))
  const extra = managed ? { PIP_BREAK_SYSTEM_PACKAGES: '1' } : {}
  if (s !== 'empty') {
    data.packages =
      s === 'mixed'
        ? ['pyflakes==3.2.0', 'click==8.1.7', 'Pygments==2.18.0', 'flake8==7.1.1']
        : [s === 'up-to-date' ? 'pyflakes' : 'pyflakes==3.2.0']
    exec(null, [...P, 'install', ...(managed ? ['--user'] : []), ...data.packages], extra)
  }
  if (s === 'mixed') {
    const source = mkdir('editable')
    writeFileSync(
      source + '/pyproject.toml',
      '[build-system]\nrequires=["setuptools"]\nbuild-backend="setuptools.build_meta"\n[project]\nname="local-tool"\nversion="1.0.0"\n[project.scripts]\nlocal-tool="local_tool:main"\n',
    )
    writeFileSync(source + '/local_tool.py', 'def main(): pass\n')
    prep(...P, 'install', '-e', source)
  }
  const list = (op) => {
    run(op, py, '-c', metadata)
    run(op, ...P, 'list', '-e', '--format', 'json')
  }
  list('list')
  run('checkUpdates', ...P, 'list', '--outdated', '--exclude-editable', '--format', 'json')
  if (['basic', 'managed-break'].includes(s)) {
    exec('update', [...P, 'install', ...(managed ? ['--user'] : []), '--upgrade', 'pyflakes'], extra)
    list('recheck')
  }
}
export function python(ctx) {
  const { manager, scenario: s, env, data, mkdir, run, prep, probe } = ctx
  if (manager === 'pip') return pip(ctx)
  const uv = manager === 'uv',
    ignore = s.includes('ignored')
  if (uv) {
    Object.assign(env, {
      UV_TOOL_DIR: mkdir('tools'),
      UV_TOOL_BIN_DIR: mkdir('tools-bin'),
      UV_NO_PROGRESS: '1',
      NO_COLOR: '1',
    })
    probe('uv', 'self', 'version', '--short')
  } else {
    Object.assign(env, { PIPX_HOME: mkdir('pipx'), PIPX_BIN_DIR: mkdir('apps'), PIPX_USE_EMOJI: '0' })
    probe('pipx', '--version')
  }
  if (s === 'unsupported-version') return
  const name = uv ? 'pygments' : 'cowsay'
  if (uv) data.config.ignoreVersionRange = ignore
  if (s !== 'empty') {
    const spec = ['up-to-date', 'unconstrained'].includes(s)
      ? name
      : uv
        ? s.startsWith('range')
          ? 'pygments>=2.18,<2.20'
          : 'pygments==2.18.0'
        : 'cowsay==5.0'
    data.packages.push(spec)
    if (s === 'unconstrained') {
      const wheels = mkdir('wheels/pygments')
      prep('python3', '-m', 'pip', 'download', '--no-deps', '-d', wheels, 'pygments==2.18.0')
      const wheel = readdirSync(wheels)[0]
      writeFileSync(wheels + '/index.html', `<a href="${wheel}">${wheel}</a>`)
      ctx.exec(null, ['uv', 'tool', 'install', spec], { UV_DEFAULT_INDEX: 'file://' + ctx.path('wheels/') })
      prep('python3', '-m', 'pip', 'download', '--no-deps', '-d', wheels, 'pygments==2.21.0')
      writeFileSync(
        wheels + '/index.html',
        readdirSync(wheels)
          .filter((x) => x.endsWith('.whl'))
          .map((x) => `<a href="${x}">${x}</a>`)
          .join('\n'),
      )
    } else if (uv) prep('uv', 'tool', 'install', spec)
    else prep('pipx', 'install', spec)
    if (s === 'mixed') {
      data.packages.push('pyflakes==3.2.0', 'flake8==6.1.0', 'pygments==2.18.0')
      prep('pipx', 'install', 'pyflakes==3.2.0')
      prep('pipx', 'pin', 'pyflakes')
      prep('pipx', 'install', '--suffix=-old', 'flake8==6.1.0')
      prep('pipx', 'inject', 'cowsay', 'pygments==2.18.0')
    }
  }
  const list = (op) =>
    run(
      op,
      manager,
      ...(uv ? ['tool'] : []),
      'list',
      ...(op === 'checkUpdates' ? ['--outdated'] : []),
      ...(uv ? ['--show-version-specifiers'] : ['--output', 'json']),
    )
  list('list')
  list('checkUpdates')
  if (['empty', 'up-to-date', 'mixed'].includes(s)) return
  if (uv) run('update', 'uv', 'tool', ...(ignore ? ['install', '--upgrade'] : ['upgrade']), '--no-progress', name)
  else run('update', 'pipx', 'upgrade', s === 'update-failed' ? 'missing-tool' : name, '--output', 'json')
  list('recheck')
}
