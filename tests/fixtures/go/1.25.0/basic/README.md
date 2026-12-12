# go 1.25.0 / basic

## 目标与接口

用 module path 查询，使用 main package path 安装。独立记录升级命令，若目标要求高于本地且禁止自动下载，实际流程应跳过。

`probe, list, checkUpdates, update, recheck`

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
go version -m -json ${ROOT}/gopath/bin/hello
```

`04-checkUpdates` · 退出码 0

```sh
go list -m -json golang.org/x/example@latest
```

`05-update` · 退出码 0

```sh
go install golang.org/x/example/hello@latest
```

`06-recheck` · 退出码 0

```sh
go version -m -json ${ROOT}/gopath/bin/hello
```
