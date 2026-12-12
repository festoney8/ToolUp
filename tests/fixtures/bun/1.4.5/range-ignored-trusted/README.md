# bun 1.4.5 / range-ignored-trusted

## 目标与接口

检查 --trust 与 --latest 组合。复查 esbuild 为 0.28.2。

`probe, list, checkUpdates, update, recheck`

## 环境准备

Linux x64 / WSL，Node.js v26.13.0。使用 @oven/bun-linux-x64 对应版本中的 bin/bun。

初始包 `esbuild@0.27.0`。配置 `{"ignoreVersionRange": true, "trustLifecycleScripts": true}`。

在本目录替换下列绝对路径并执行。默认只生成临时结果。重采写回时追加 `--record`，保留环境时追加 `--keep-temp`。详见[采集约定](../../../README.md)。

```sh
FIXTURE_EXE=/path/to/bun node prepare.mjs
```

## 原始命令与观察结果

[完整参数、环境变量及准备命令](commands.json)。下列编号对应 [output](output/) 中分开的标准输出和错误输出。

`01-probe` · 退出码 0

```sh
bun --version
```

`02-list` · 退出码 0

```sh
bun pm ls -g
```

`03-checkUpdates` · 退出码 0

```sh
bun outdated -g
```

`04-update` · 退出码 0

```sh
bun update -g --latest --trust esbuild
```

`05-recheck` · 退出码 0

```sh
bun pm ls -g
```
