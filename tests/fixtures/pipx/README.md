# pipx 样本

[固定设计](../../../docs/design/包管理器/pipx.md) · [离线使用约定](../README.md)

从 1.16.0 开始支持。独立 PIPX_HOME 中的 cowsay 用于 JSON 升级结果对照，另用 pyflakes 和 flake8 检验排除规则。

在独立 Python 3.13 环境安装指定 pipx，选择环境的 bin/pipx。系统需支持 venv 和 pip。

## 场景索引

- [1.15.0 / unsupported-version](1.15.0/unsupported-version/README.md) — 拒绝低于支持下限的环境，后续不得安装。
- [1.16.0 / basic](1.16.0/basic/README.md) — 根据 JSON status 识别 cowsay 升级成功，复查 6.1。
- [1.17.14 / basic](1.17.14/basic/README.md) — 根据 JSON status 识别 cowsay 升级成功，复查 6.1。
- [1.18.0 / basic](1.18.0/basic/README.md) — 根据 JSON status 识别 cowsay 升级成功，复查 6.1。
- [1.19.2 / basic](1.19.2/basic/README.md) — 根据 JSON status 识别 cowsay 升级成功，复查 6.1。
- [1.19.2 / empty](1.19.2/empty/README.md) — 没有可升级的用户工具。检查空列表和诊断输出。
- [1.19.2 / mixed](1.19.2/mixed/README.md) — 跳过被 pin 的 pyflakes、带后缀的 flake8 和含注入依赖的 cowsay。
- [1.19.2 / up-to-date](1.19.2/up-to-date/README.md) — 已安装工具没有更高的可用版本，候选应为空。
- [1.19.2 / update-failed](1.19.2/update-failed/README.md) — 直接升级未安装的 missing-tool，读取 JSON status=error 和 errors。
- [missing / unavailable](missing/unavailable/README.md) — 空 PATH 下探测应得到 ENOENT，停止操作。
