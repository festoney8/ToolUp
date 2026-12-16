# go 样本

[固定设计](../../../docs/design/包管理器/go.md) · [离线使用约定](../README.md)

从 1.18 开始支持。1.21 前后对照工具链行为，1.25 起用 JSON 读取构建信息。临时 GOPATH 中的 hello 和 stringer 分别覆盖模块路径变化和最低工具链要求。

解压相应 Linux amd64 Go 发行包并指定 go/bin/go。auto 场景还需下载工具链的网络和磁盘空间。

## 场景索引

- [1.17.13 / unsupported-version](1.17.13/unsupported-version/README.md) — 拒绝低于支持下限的环境，后续不得安装。
- [1.18 / basic](1.18/basic/README.md) — 用 module path 查询，使用 main package path 安装。独立记录升级命令，若目标要求高于本地且禁止自动下载，实际流程应跳过。
- [1.20.14 / basic](1.20.14/basic/README.md) — 用 module path 查询，使用 main package path 安装。独立记录升级命令，若目标要求高于本地且禁止自动下载，实际流程应跳过。
- [1.21.0 / basic](1.21.0/basic/README.md) — 用 module path 查询，使用 main package path 安装。独立记录升级命令，若目标要求高于本地且禁止自动下载，实际流程应跳过。
- [1.24.0 / basic](1.24.0/basic/README.md) — 用 module path 查询，使用 main package path 安装。独立记录升级命令，若目标要求高于本地且禁止自动下载，实际流程应跳过。
- [1.24.0 / build-tags](1.24.0/build-tags/README.md) — 从文本 build 行读取 `-tags=postgres`，自动切换工具链后复查 migrate。
- [1.24.0 / mixed](1.24.0/mixed/README.md) — GOBIN 为空时读取 GOPATH/bin。跳过 Main 为空、(devel) 和非 Go 文件。
- [1.24.0 / toolchain-auto](1.24.0/toolchain-auto/README.md) — 允许自动下载后，复查 stringer 使用 Go 1.26.12 编译。
- [1.24.0 / toolchain-local](1.24.0/toolchain-local/README.md) — stringer 所需 Go 1.26.0 高于本地 1.24.0，默认跳过。
- [1.25.0 / basic](1.25.0/basic/README.md) — 用 module path 查询，使用 main package path 安装。独立记录升级命令，若目标要求高于本地且禁止自动下载，实际流程应跳过。
- [1.25.0 / mixed](1.25.0/mixed/README.md) — GOBIN 为空时读取 GOPATH/bin。跳过 Main 为空、(devel) 和非 Go 文件。
- [1.27.5 / basic](1.27.5/basic/README.md) — 用 module path 查询，使用 main package path 安装。独立记录升级命令，若目标要求高于本地且禁止自动下载，实际流程应跳过。
- [1.27.5 / build-tags](1.27.5/build-tags/README.md) — 从 JSON Settings 读取 `-tags`，使用本地工具链升级 migrate 并复查标签。
- [1.27.5 / empty](1.27.5/empty/README.md) — 没有可升级的用户工具。检查空列表和诊断输出。
- [1.27.5 / mixed](1.27.5/mixed/README.md) — GOBIN 为空时读取 GOPATH/bin。跳过 Main 为空、(devel) 和非 Go 文件。
- [1.27.5 / up-to-date](1.27.5/up-to-date/README.md) — 已安装工具没有更高的可用版本，候选应为空。
- [missing / unavailable](missing/unavailable/README.md) — 空 PATH 下探测应得到 ENOENT，停止操作。
