# bun 1.4.5 / mixed

## 目标与接口

过滤别名、本地工具及 yarn，对全局列表与表格取交集。

`probe, list, checkUpdates`

## 环境准备

Linux x64 / WSL，Node.js v26.13.0。使用 @oven/bun-linux-x64 对应版本中的 bin/bun。

初始包 `semver@6.3.1, @types/ms@0.7.34, yarn@1.22.19, my-zod@npm:zod@3.22.4, ${ROOT}/local`。配置 `{"ignoreVersionRange": false, "trustLifecycleScripts": false}`。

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
