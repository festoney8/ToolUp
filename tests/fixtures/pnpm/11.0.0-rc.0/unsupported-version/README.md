# pnpm 11.0.0-rc.0 / unsupported-version

## 目标与接口

拒绝低于支持下限的环境，后续不得安装。

`probe`

## 环境准备

Linux x64 / WSL，Node.js v26.13.0。指定 pnpm CLI。可在临时前缀安装 pnpm@对应版本，选择 node_modules/.bin/pnpm。若 12.x 缺少本机二进制，在该临时目录运行 node node_modules/pnpm/install.js。

初始包 `无预装工具`。配置 `默认设置`。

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
