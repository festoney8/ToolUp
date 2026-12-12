import { readFileSync, writeFileSync, realpathSync } from 'node:fs'
import { dirname } from 'node:path'
export function dotnet({ version, scenario: s, env, data, mkdir, run, prep, probe }) {
  Object.assign(env, {
    DOTNET_ROOT: dirname(realpathSync(process.env.FIXTURE_EXE)),
    DOTNET_CLI_HOME: env.HOME,
    NUGET_PACKAGES: mkdir('nuget'),
    DOTNET_NOLOGO: '1',
    DOTNET_CLI_UI_LANGUAGE: 'en',
    DOTNET_CLI_TELEMETRY_OPTOUT: '1',
    NO_COLOR: '1',
  })
  if (s === 'multi-source')
    writeFileSync(
      mkdir('home/.nuget/NuGet') + '/NuGet.Config',
      '<configuration><packageSources><clear/><add key="nuget" value="https://api.nuget.org/v3/index.json"/><add key="mirror" value="https://api.nuget.org/v3/index.json"/></packageSources></configuration>',
    )
  run('probe', 'dotnet', 'tool', '-h')
  run('probe', 'dotnet', 'package', 'search', '-h')
  probe('dotnet', '--version')
  if (s === 'unsupported-version') return
  const list = (op) =>
    run(op, 'dotnet', 'tool', 'list', '-g', ...(version.startsWith('8.') ? [] : ['--format', 'json']))
  if (s === 'multi-command') {
    const src = mkdir('src'),
      feed = mkdir('feed')
    writeFileSync(
      src + '/Tool.csproj',
      '<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>net10.0</TargetFramework><PackAsTool>true</PackAsTool><ToolCommandName>first</ToolCommandName><PackageId>ToolUp.Demo</PackageId></PropertyGroup></Project>',
    )
    writeFileSync(src + '/Program.cs', 'System.Console.WriteLine("demo");')
    prep('dotnet', 'pack', src, '-o', feed)
    const pkg = feed + '/ToolUp.Demo.1.0.0.nupkg'
    prep('unzip', pkg, '-d', mkdir('package'))
    const file = 'tools/net10.0/any/DotnetToolSettings.xml'
    const xml = readFileSync(mkdir('package') + '/' + file, 'utf8')
    writeFileSync(
      mkdir('package') + '/' + file,
      xml.replace('</Commands>', '<Command Name="second" EntryPoint="Tool.dll" Runner="dotnet" /></Commands>'),
    )
    prep(
      'python3',
      '-c',
      'import shutil,sys; shutil.make_archive(sys.argv[1], "zip", sys.argv[2]); shutil.move(sys.argv[1]+".zip", sys.argv[1])',
      pkg,
      mkdir('package'),
    )
    env.DOTNET_CLI_HOME = env.HOME
    writeFileSync(
      mkdir('home/.nuget/NuGet') + '/NuGet.Config',
      `<configuration><packageSources><clear/><add key="local" value="${feed}"/></packageSources></configuration>`,
    )
    run('update', 'dotnet', 'tool', 'update', '--ignore-failed-sources', '-g', 'ToolUp.Demo')
    list('recheck')
    return
  }
  if (s === 'empty') {
    list('list')
    return
  }
  const name = 'dotnet-ef',
    v = s === 'up-to-date' ? 'latest' : '8.0.0'
  data.packages = [name + '@' + v]
  prep('dotnet', 'tool', 'install', '-g', name, ...(v === 'latest' ? [] : ['--version', v]))
  list('list')
  run('checkUpdates', 'dotnet', 'package', 'search', name, '--exact-match', '--format', 'json')
  if (s === 'basic') {
    run('update', 'dotnet', 'tool', 'update', '--ignore-failed-sources', '-g', name)
    list('recheck')
  }
}
