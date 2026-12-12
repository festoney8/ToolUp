# dotnet 9.0.100 / basic

## 目标与接口

解析工具列表和搜索结果，检查 dotnet-ef 升级退出码并复查。本次 SDK 拒绝目标包，原版本保留。

`probe, list, checkUpdates, update, recheck`

## 环境准备

Linux x64 / WSL，Node.js v26.13.0。解压对应 Linux x64 SDK 到独立目录并选择其中的 dotnet。multi-command 另需 unzip、Python 3。

初始包 `dotnet-ef@8.0.0`。配置 `默认设置`。

在本目录替换下列绝对路径并执行。默认只生成临时结果。重采写回时追加 `--record`，保留环境时追加 `--keep-temp`。详见[采集约定](../../../README.md)。

```sh
FIXTURE_EXE=/path/to/dotnet node prepare.mjs
```

## 原始命令与观察结果

[完整参数、环境变量及准备命令](commands.json)。下列编号对应 [output](output/) 中分开的标准输出和错误输出。

`01-probe` · 退出码 0

```sh
dotnet tool -h
```

`02-probe` · 退出码 0

```sh
dotnet package search -h
```

`03-probe` · 退出码 0

```sh
dotnet --version
```

`04-list` · 退出码 0

```sh
dotnet tool list -g --format json
```

`05-checkUpdates` · 退出码 0

```sh
dotnet package search dotnet-ef --exact-match --format json
```

`06-update` · 退出码 1

```sh
dotnet tool update --ignore-failed-sources -g dotnet-ef
```

`07-recheck` · 退出码 0

```sh
dotnet tool list -g --format json
```
