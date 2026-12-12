# npm 12.2.0 / basic

## 目标与接口

读取 semver 更新结果并复查 6.3.1 到 7.8.6 的变化。

`probe, list, checkUpdates, update, recheck`

## 环境准备

Linux x64 / WSL，Node.js v26.13.0。指定 npm CLI。可在临时前缀安装 npm@对应版本，选择 node_modules/.bin/npm。

初始包 `semver@6.3.1`。配置 `{"allowLifecycleScripts": false}`。

在本目录替换下列绝对路径并执行。默认只生成临时结果。重采写回时追加 `--record`，保留环境时追加 `--keep-temp`。详见[采集约定](../../../README.md)。

```sh
FIXTURE_EXE=/path/to/npm node prepare.mjs
```

## 原始命令与观察结果

[完整参数、环境变量及准备命令](commands.json)。下列编号对应 [output](output/) 中分开的标准输出和错误输出。

`01-probe` · 退出码 0

```sh
npm --version
```

`02-list` · 退出码 0

```sh
npm ls -g --depth=0 --json
```

`03-checkUpdates` · 退出码 1

```sh
npm outdated -g --json
```

`04-update` · 退出码 0

```sh
npm update -g semver
```

`05-recheck` · 退出码 0

```sh
npm ls -g --depth=0 --json
```
