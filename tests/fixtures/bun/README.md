# bun 样本

[固定设计](../../../docs/design/包管理器/bun.md) · [离线使用约定](../README.md)

从 1.2.12 开始支持。用独立 BUN_INSTALL 捕获树形列表和表格。esbuild 用于交叉验证两个开关。

使用 @oven/bun-linux-x64 对应版本中的 bin/bun。

## 场景索引

- [1.2.11 / unsupported-version](1.2.11/unsupported-version/README.md) — 拒绝低于支持下限的环境，后续不得安装。
- [1.2.12 / basic](1.2.12/basic/README.md) — 解析 semver 表格并复查保留安装范围时的版本。
- [1.3.0 / basic](1.3.0/basic/README.md) — 解析 semver 表格并复查保留安装范围时的版本。
- [1.4.0 / basic](1.4.0/basic/README.md) — 解析 semver 表格并复查保留安装范围时的版本。
- [1.4.5 / basic](1.4.5/basic/README.md) — 解析 semver 表格并复查保留安装范围时的版本。
- [1.4.5 / empty](1.4.5/empty/README.md) — 空目录列表为零个包，outdated 因缺少 package.json 退出 1。
- [1.4.5 / mixed](1.4.5/mixed/README.md) — 过滤别名、本地工具及 yarn，对全局列表与表格取交集。
- [1.4.5 / range-ignored-trusted](1.4.5/range-ignored-trusted/README.md) — 检查 --trust 与 --latest 组合。复查 esbuild 为 0.28.2。
- [1.4.5 / range-ignored-untrusted](1.4.5/range-ignored-untrusted/README.md) — 检查 --trust 与 --latest 组合。复查 esbuild 为 0.28.2。
- [1.4.5 / range-restricted-trusted](1.4.5/range-restricted-trusted/README.md) — 检查 --trust 与 --latest 组合。复查 esbuild 为 0.27.0。
- [1.4.5 / range-restricted-untrusted](1.4.5/range-restricted-untrusted/README.md) — 检查 --trust 与 --latest 组合。复查 esbuild 为 0.27.0。
- [1.4.5 / up-to-date](1.4.5/up-to-date/README.md) — 已安装工具没有更高的可用版本，候选应为空。
- [missing / unavailable](missing/unavailable/README.md) — 空 PATH 下探测应得到 ENOENT，停止操作。
