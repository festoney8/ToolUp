# go 1.27.5 / build-tags

## 目标与接口

用模块路径查询最新版，用主包路径和 `-tags=postgres` 将 migrate 从 `v4.19.0` 升级到 `v4.20.1`。升级前后的 JSON 输出中，`Settings` 都含有 `{"Key":"-tags","Value":"postgres"}`。安装使用本机 Go 1.27.5。

## 环境准备

Linux x64 / WSL，Node.js v26.13.0，本机 Go 1.27.5，允许下载模块。在 `~/go/bin/migrate` 准备由 Go 1.27.5 编译、带 `postgres` 标签的 `v4.19.0`。脚本只将该文件复制到临时 GOBIN，安装和复查均针对副本。

在本目录运行以下命令。默认生成临时预览，写回时追加 `--record`。详见[采集约定](../../../README.md)。

```sh
FIXTURE_EXE="$(command -v go)" node prepare.mjs
```

## 原始命令与观察结果

六条命令均以 0 退出。全程使用 `GOTOOLCHAIN=local`。详见[命令记录](commands.json)和[原始输出](output/)。

```sh
go env GOVERSION
go env GOBIN
go version -m -json ${ROOT}/gopath/bin/migrate
go list -m -json github.com/golang-migrate/migrate/v4@latest
go install -tags=postgres github.com/golang-migrate/migrate/v4/cmd/migrate@latest
go version -m -json ${ROOT}/gopath/bin/migrate
```
