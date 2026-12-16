# pip 样本

[固定设计](../../../docs/design/包管理器/pip.md) · [离线使用约定](../README.md)

Python 3.8 和 pip 20.1 是支持下限。23.0 开始检测 PEP 668。pyflakes 提供 CLI，click 仅作为库。普通场景在临时 venv 中安装指定 pip。

用 UV_EXE 指向 uv，以 PYTHON_EXE 指定对应解释器。3.8、3.11 可用独立 CPython。managed 场景复制 Debian 的 /usr/bin/python3 和 /usr/lib/python3.13，仅在副本创建标记并安装到临时用户目录。

## 场景索引

- [20.0.2 / unsupported-version](20.0.2/unsupported-version/README.md) — 拒绝低于支持下限的环境，后续不得安装。
- [20.1 / basic](20.1/basic/README.md) — 根据入口点和 outdated 交集筛选 pyflakes。升级命令也作为独立样本，若无候选，实际流程不应执行。
- [22.3.1 / basic](22.3.1/basic/README.md) — 根据入口点和 outdated 交集筛选 pyflakes。升级命令也作为独立样本，若无候选，实际流程不应执行。
- [23.0 / basic](23.0/basic/README.md) — 根据入口点和 outdated 交集筛选 pyflakes。升级命令也作为独立样本，若无候选，实际流程不应执行。
- [23.0.1 / basic](23.0.1/basic/README.md) — 根据入口点和 outdated 交集筛选 pyflakes。升级命令也作为独立样本，若无候选，实际流程不应执行。
- [24.3.1 / basic](24.3.1/basic/README.md) — 根据入口点和 outdated 交集筛选 pyflakes。升级命令也作为独立样本，若无候选，实际流程不应执行。
- [26.3 / basic](26.3/basic/README.md) — 根据入口点和 outdated 交集筛选 pyflakes。升级命令也作为独立样本，若无候选，实际流程不应执行。
- [26.3 / empty](26.3/empty/README.md) — 没有可升级的用户工具。检查空列表和诊断输出。
- [26.3 / managed-break](26.3/managed-break/README.md) — 仅对允许的升级设置 PIP_BREAK_SYSTEM_PACKAGES，复查 pyflakes 从 3.2.0 升到 4.1.0。
- [26.3 / managed-skip](26.3/managed-skip/README.md) — PEP 668 检测为 True，默认跳过整个环境。
- [26.3 / mixed](26.3/mixed/README.md) — 核对 editable 清单，排除 local-tool、无入口的 click 和 pip，按规范化名称匹配 Pygments。
- [26.3 / no-pip](26.3/no-pip/README.md) — 解释器可用，虚拟环境没有 pip。目录版本仅表示目标测试组。
- [26.3 / python-old](26.3/python-old/README.md) — Python 3.7.17 低于下限。未调用 pip，目录版本仅表示目标测试组。
- [26.3 / python-only](26.3/python-only/README.md) — python3 启动失败后回退到 python，后续使用同一解释器。
- [26.3 / up-to-date](26.3/up-to-date/README.md) — 已安装工具没有更高的可用版本，候选应为空。
- [missing / unavailable](missing/unavailable/README.md) — 空 PATH 下探测应得到 ENOENT，停止操作。
