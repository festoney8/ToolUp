# uv 样本

[固定设计](../../../docs/design/包管理器/uv.md) · [离线使用约定](../README.md)

从 0.10.10 开始支持。使用独立 UV_TOOL_DIR，通过 Pygments 对照固定、范围和无约束安装。

可在独立 Python 环境安装指定 uv 并选择 bin/uv。unconstrained 另需系统 python3 -m pip download。

## 场景索引

- [0.10.10 / basic](0.10.10/basic/README.md) — 固定版本下升级退出 0，复查仍为 2.18.0。
- [0.10.9 / unsupported-version](0.10.9/unsupported-version/README.md) — 拒绝低于支持下限的环境，后续不得安装。
- [0.11.0 / basic](0.11.0/basic/README.md) — 固定版本下升级退出 0，复查仍为 2.18.0。
- [0.12.0 / basic](0.12.0/basic/README.md) — 固定版本下升级退出 0，复查仍为 2.18.0。
- [0.13.8 / basic](0.13.8/basic/README.md) — 固定版本下升级退出 0，复查仍为 2.18.0。
- [0.13.8 / empty](0.13.8/empty/README.md) — 没有可升级的用户工具。检查空列表和诊断输出。
- [0.13.8 / pinned](0.13.8/pinned/README.md) — 固定版本下升级退出 0，复查仍为 2.18.0。
- [0.13.8 / pinned-ignored](0.13.8/pinned-ignored/README.md) — 绕过固定约束，复查为 2.21.0。
- [0.13.8 / range](0.13.8/range/README.md) — 保留 >=2.18,<2.20，复查仍为 2.19.2。
- [0.13.8 / range-ignored](0.13.8/range-ignored/README.md) — 跳过原安装范围，复查跨范围升级结果。
- [0.13.8 / unconstrained](0.13.8/unconstrained/README.md) — 临时索引先仅提供 2.18.0，随后加入 2.21.0。无 required 约束时应升级成功。
- [0.13.8 / up-to-date](0.13.8/up-to-date/README.md) — 已安装工具没有更高的可用版本，候选应为空。
- [missing / unavailable](missing/unavailable/README.md) — 空 PATH 下探测应得到 ENOENT，停止操作。
