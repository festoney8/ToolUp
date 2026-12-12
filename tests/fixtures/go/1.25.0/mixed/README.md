# go 1.25.0 / mixed

## 目标与接口

GOBIN 为空时读取 GOPATH/bin。跳过 Main 为空、(devel) 和非 Go 文件。

`probe, list, checkUpdates`

## 环境准备

Linux x64 / WSL，Node.js v26.13.0。解压相应 Linux amd64 Go 发行包并指定 go/bin/go。auto 场景还需下载工具链的网络和磁盘空间。

初始包 `golang.org/x/example/hello@v0.0.0-20220412213650-2e68773dfca0`。配置 `{"autoToolchain": false}`。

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
go env GOPATH
```

`04-list` · 退出码 0

```sh
go version -m -json ${ROOT}/gopath/bin/dev
```

`05-list` · 退出码 0

```sh
go version -m -json ${ROOT}/gopath/bin/hello
```

`06-list` · 退出码 0

```sh
go version -m -json ${ROOT}/gopath/bin/local
```

`07-list` · 退出码 1

```sh
go version -m -json ${ROOT}/gopath/bin/other
```

`08-checkUpdates` · 退出码 0

```sh
go list -m -json golang.org/x/example@latest
```
