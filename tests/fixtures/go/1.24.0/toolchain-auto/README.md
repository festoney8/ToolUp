# go 1.24.0 / toolchain-auto

## 目标与接口

允许自动下载后，复查 stringer 使用 Go 1.26.12 编译。

`probe, list, checkUpdates, update, recheck`

## 环境准备

Linux x64 / WSL，Node.js v26.13.0。解压相应 Linux amd64 Go 发行包并指定 go/bin/go。auto 场景还需下载工具链的网络和磁盘空间。

初始包 `golang.org/x/tools/cmd/stringer@v0.20.0`。配置 `{"autoToolchain": true}`。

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

`03-list` · 退出码 0

```sh
go version -m ${ROOT}/gopath/bin/stringer
```

`04-checkUpdates` · 退出码 0

```sh
go list -m -json golang.org/x/tools@latest
```

`05-update` · 退出码 0

```sh
go install golang.org/x/tools/cmd/stringer@latest
```

`06-recheck` · 退出码 0

```sh
go version -m ${ROOT}/gopath/bin/stringer
```
