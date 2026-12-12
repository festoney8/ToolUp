# dotnet 10.0.404 / multi-command

## 目标与接口

临时 NuGet 包声明两个命令。SDK 拒绝安装，复查为空。此样本只验证失败处理。

`probe, update, recheck`

## 环境准备

Linux x64 / WSL，Node.js v26.13.0。解压对应 Linux x64 SDK 到独立目录并选择其中的 dotnet。multi-command 另需 unzip、Python 3。

初始包 `无预装工具`。配置 `默认设置`。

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

`04-update` · 退出码 1

```sh
dotnet tool update --ignore-failed-sources -g ToolUp.Demo
```

`05-recheck` · 退出码 0

```sh
dotnet tool list -g --format json
```
