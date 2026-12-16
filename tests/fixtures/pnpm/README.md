# pnpm 样本

[固定设计](../../../docs/design/包管理器/pnpm.md) · [离线使用约定](../README.md)

11.1.0 是支持下限。11.0 的候选版和稳定版均应拒绝。使用独立 PNPM_HOME，比较 semver 的 wanted 和 latest。

指定 pnpm CLI。可在临时前缀安装 pnpm@对应版本，选择 node_modules/.bin/pnpm。若 12.x 缺少本机二进制，在该临时目录运行 node node_modules/pnpm/install.js。

## 场景索引

- [10.30.0 / unsupported-version](10.30.0/unsupported-version/README.md) — 拒绝低于支持下限的环境，后续不得安装。
- [11.0.0 / unsupported-version](11.0.0/unsupported-version/README.md) — 拒绝低于支持下限的环境，后续不得安装。
- [11.0.0-rc.0 / unsupported-version](11.0.0-rc.0/unsupported-version/README.md) — 拒绝低于支持下限的环境，后续不得安装。
- [11.1.0 / basic](11.1.0/basic/README.md) — 默认保留范围，复查 semver 仍为 6.3.1。
- [12.0.0 / basic](12.0.0/basic/README.md) — 默认保留范围，复查 semver 仍为 6.3.1。
- [12.21.0 / basic](12.21.0/basic/README.md) — 默认保留范围，复查 semver 仍为 6.3.1。
- [12.21.0 / builds](12.21.0/builds/README.md) — 从 NDJSON 的 pnpm:ignored-scripts 事件读取受阻包，复查 esbuild 版本。
- [12.21.0 / empty](12.21.0/empty/README.md) — 没有可升级的用户工具。检查空列表和诊断输出。
- [12.21.0 / mixed](12.21.0/mixed/README.md) — 排除 from 不匹配的别名、yarn 以及不在更新结果内的包。
- [12.21.0 / range-ignored](12.21.0/range-ignored/README.md) — 跳过原安装范围，复查跨范围升级结果。
- [12.21.0 / up-to-date](12.21.0/up-to-date/README.md) — 已安装工具没有更高的可用版本，候选应为空。
- [missing / unavailable](missing/unavailable/README.md) — 空 PATH 下探测应得到 ENOENT，停止操作。
