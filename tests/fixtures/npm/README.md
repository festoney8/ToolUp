# npm 样本

[固定设计](../../../docs/design/包管理器/npm.md) · [离线使用约定](../README.md)

8 是支持下限。12 开始区分生命周期脚本策略。semver 用于跨主版本升级，esbuild 提供 postinstall。安装到临时 prefix。

指定 npm CLI。可在临时前缀安装 npm@对应版本，选择 node_modules/.bin/npm。

## 场景索引

- [10.9.2 / basic](10.9.2/basic/README.md) — 读取 semver 更新结果并复查 6.3.1 到 7.8.6 的变化。
- [11.0.0 / basic](11.0.0/basic/README.md) — 读取 semver 更新结果并复查 6.3.1 到 7.8.6 的变化。
- [12.0.0 / basic](12.0.0/basic/README.md) — 读取 semver 更新结果并复查 6.3.1 到 7.8.6 的变化。
- [12.2.0 / basic](12.2.0/basic/README.md) — 读取 semver 更新结果并复查 6.3.1 到 7.8.6 的变化。
- [12.2.0 / empty](12.2.0/empty/README.md) — 没有可升级的用户工具。检查空列表和诊断输出。
- [12.2.0 / missing-prefix](12.2.0/missing-prefix/README.md) — prefix 下没有 lib，列表和查询均返回 ENOENT。
- [12.2.0 / mixed](12.2.0/mixed/README.md) — 排除 resolved 本地包及 yarn，识别作用域包。
- [12.2.0 / problems](12.2.0/problems/README.md) — 损坏的清单、断链与无版本包均缺少 version，应跳过。此次没有出现 problems 数组。
- [12.2.0 / query-failed](12.2.0/query-failed/README.md) — 临时 registry 拒绝连接。区分查询错误与正常有更新时的退出码 1。
- [12.2.0 / scripts-disabled](12.2.0/scripts-disabled/README.md) — 升级退出 0，stderr 出现 npm warn install-scripts，应提示脚本受阻。
- [12.2.0 / scripts-enabled](12.2.0/scripts-enabled/README.md) — 仅在升级步骤允许脚本，确认没有 install-scripts 拦截警告。
- [12.2.0 / up-to-date](12.2.0/up-to-date/README.md) — 已安装工具没有更高的可用版本，候选应为空。
- [12.2.0 / update-failed](12.2.0/update-failed/README.md) — 升级失败后复查，应保持原版本。
- [7.24.2 / unsupported-version](7.24.2/unsupported-version/README.md) — 拒绝低于支持下限的环境，后续不得安装。
- [8.0.0 / basic](8.0.0/basic/README.md) — 读取 semver 更新结果并复查 6.3.1 到 7.8.6 的变化。
- [8.19.4 / basic](8.19.4/basic/README.md) — 读取 semver 更新结果并复查 6.3.1 到 7.8.6 的变化。
- [missing / unavailable](missing/unavailable/README.md) — 空 PATH 下探测应得到 ENOENT，停止操作。
