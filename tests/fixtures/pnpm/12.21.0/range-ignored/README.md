# pnpm 12.21.0 / range-ignored

## 目标与接口

跳过原安装范围，复查跨范围升级结果。

`probe, list, checkUpdates, update, recheck`

## 环境准备

Linux x64 / WSL，Node.js v26.13.0。指定 pnpm CLI。可在临时前缀安装 pnpm@对应版本，选择 node_modules/.bin/pnpm。若 12.x 缺少本机二进制，在该临时目录运行 node node_modules/pnpm/install.js。

初始包 `semver@6.3.1`。配置 `{"ignoreVersionRange": true}`。

在本目录替换下列绝对路径并执行。默认只生成临时结果。重采写回时追加 `--record`，保留环境时追加 `--keep-temp`。详见[采集约定](../../../README.md)。

```sh
FIXTURE_EXE=/path/to/pnpm node prepare.mjs
```

## 原始命令与观察结果

[完整参数、环境变量及准备命令](commands.json)。下列编号对应 [output](output/) 中分开的标准输出和错误输出。

`01-probe` · 退出码 0

```sh
pnpm --version
```

`02-list` · 退出码 0

```sh
pnpm list -g --json
```

`03-checkUpdates` · 退出码 1

```sh
pnpm outdated -g --format json
```

`04-update` · 退出码 0

```sh
pnpm update --reporter=ndjson -g --latest semver
```

`05-recheck` · 退出码 0

```sh
pnpm list -g --json
```
