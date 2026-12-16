# cargo 样本

[固定设计](../../../docs/design/包管理器/cargo.md) · [离线使用约定](../README.md)

1.41 起支持。1.51 至 1.99 使用 --locked。basic 使用本地 registry 中提供两个二进制的 toolup-fixture。另用 ripgrep 采集公共索引、编译和 binstall。所有安装均在临时 CARGO_HOME。

使用独立 Cargo 二进制和真实 rustc 路径，避免 rustup 代理。此次统一使用 rustc 1.100.1。需要 tar、系统链接器，mixed 另用 Git。

## 场景索引

- [1.100.0 / basic](1.100.0/basic/README.md) — 按版本检查 --locked 参数。两个二进制只计一个工具，复查 1.0.0 到 1.1.0。
- [1.100.1 / basic](1.100.1/basic/README.md) — 按版本检查 --locked 参数。两个二进制只计一个工具，复查 1.0.0 到 1.1.0。
- [1.100.1 / binstall](1.100.1/binstall/README.md) — 检测到 binstall 并启用快速安装，复查 ripgrep 从 13.0.0 升至 16.0.0。
- [1.100.1 / compile](1.100.1/compile/README.md) — 使用 cargo install 编译，复查 ripgrep 从 13.0.0 升至 16.0.0。
- [1.100.1 / empty](1.100.1/empty/README.md) — 没有可升级的用户工具。检查空列表和诊断输出。
- [1.100.1 / index](1.100.1/index/README.md) — 按包名长度验证四种路径。对原始 JSON Lines 排除撤回、预发布和超出 rustc 能力的版本，另处理 HTTP 404。
- [1.100.1 / mixed](1.100.1/mixed/README.md) — 仅保留 registry 的 ripgrep，排除本地 path 和 Git 安装。
- [1.100.1 / up-to-date](1.100.1/up-to-date/README.md) — 已安装工具没有更高的可用版本，候选应为空。
- [1.40.0 / unsupported-version](1.40.0/unsupported-version/README.md) — 拒绝低于支持下限的环境，后续不得安装。
- [1.41.0 / basic](1.41.0/basic/README.md) — 按版本检查 --locked 参数。两个二进制只计一个工具，复查 1.0.0 到 1.1.0。
- [1.50.0 / basic](1.50.0/basic/README.md) — 按版本检查 --locked 参数。两个二进制只计一个工具，复查 1.0.0 到 1.1.0。
- [1.51.0 / basic](1.51.0/basic/README.md) — 按版本检查 --locked 参数。两个二进制只计一个工具，复查 1.0.0 到 1.1.0。
- [1.99.0 / basic](1.99.0/basic/README.md) — 按版本检查 --locked 参数。两个二进制只计一个工具，复查 1.0.0 到 1.1.0。
- [missing / unavailable](missing/unavailable/README.md) — 空 PATH 下探测应得到 ENOENT，停止操作。
