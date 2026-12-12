# go 1.27.5 / empty

## 目标与接口

没有可升级的用户工具。检查空列表和诊断输出。

`probe, list`

## 环境准备

Linux x64 / WSL，Node.js v26.13.0。解压相应 Linux amd64 Go 发行包并指定 go/bin/go。auto 场景还需下载工具链的网络和磁盘空间。

初始包 `无预装工具`。配置 `默认设置`。

在本目录替换下列绝对路径并执行。默认只生成临时结果。重采写回时追加 `--record`，保留环境时追加 `--keep-temp`。详见[采集约定](../../../README.md)。

```sh
FIXTURE_EXE=/path/to/go node prepare.mjs
```

## 原始命令与观察结果

[完整参数、环境变量及准备命令](commands.json)。下列编号对应 [output](output/) 中分开的标准输出和错误输出。

`01-probe` · 退出码 0

```sh
go env GOVERSION
```

`02-list` · 退出码 0

```sh
go env GOBIN
```
