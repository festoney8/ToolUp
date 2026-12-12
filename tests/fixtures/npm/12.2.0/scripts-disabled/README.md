# npm 12.2.0 / scripts-disabled

## 目标与接口

升级退出 0，stderr 出现 npm warn install-scripts，应提示脚本受阻。

`probe, list, checkUpdates, update, recheck`

## 环境准备

Linux x64 / WSL，Node.js v26.13.0。指定 npm CLI。可在临时前缀安装 npm@对应版本，选择 node_modules/.bin/npm。

初始包 `esbuild@0.27.0`。配置 `{"allowLifecycleScripts": false}`。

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
npm update -g esbuild
```

`05-recheck` · 退出码 0

```sh
npm ls -g --depth=0 --json
```
