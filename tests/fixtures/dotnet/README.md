# dotnet 样本

[固定设计](../../../docs/design/包管理器/dotnet.md) · [离线使用约定](../README.md)

8.0.200 起支持，9.0.100 起使用 JSON 列表。dotnet-ef 用于测试 SDK 兼容性。临时 CLI 主目录和 NuGet 缓存均独立。

解压对应 Linux x64 SDK 到独立目录并选择其中的 dotnet。multi-command 另需 unzip、Python 3。

## 场景索引

- [10.0.100 / basic](10.0.100/basic/README.md) — 解析工具列表和搜索结果，检查 dotnet-ef 升级退出码并复查。本次升至 11.0.1。
- [10.0.404 / basic](10.0.404/basic/README.md) — 解析工具列表和搜索结果，检查 dotnet-ef 升级退出码并复查。本次升至 11.0.1。
- [10.0.404 / empty](10.0.404/empty/README.md) — 没有可升级的用户工具。检查空列表和诊断输出。
- [10.0.404 / multi-command](10.0.404/multi-command/README.md) — 临时 NuGet 包声明两个命令。SDK 拒绝安装，复查为空。此样本只验证失败处理。
- [10.0.404 / multi-source](10.0.404/multi-source/README.md) — 两个源名指向相同 NuGet 源，应按包名和版本去重。
- [10.0.404 / up-to-date](10.0.404/up-to-date/README.md) — 已安装工具没有更高的可用版本，候选应为空。
- [8.0.100 / unsupported-version](8.0.100/unsupported-version/README.md) — 拒绝低于支持下限的环境，后续不得安装。
- [8.0.200 / basic](8.0.200/basic/README.md) — 解析工具列表和搜索结果，检查 dotnet-ef 升级退出码并复查。本次 SDK 拒绝目标包，原版本保留。
- [8.0.404 / basic](8.0.404/basic/README.md) — 解析工具列表和搜索结果，检查 dotnet-ef 升级退出码并复查。本次 SDK 拒绝目标包，原版本保留。
- [9.0.100 / basic](9.0.100/basic/README.md) — 解析工具列表和搜索结果，检查 dotnet-ef 升级退出码并复查。本次 SDK 拒绝目标包，原版本保留。
- [missing / unavailable](missing/unavailable/README.md) — 空 PATH 下探测应得到 ENOENT，停止操作。
