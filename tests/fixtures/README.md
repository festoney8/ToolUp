# ToolUp 包管理器命令样本

2026-12-13 在 Linux x64 / WSL 采集，2026-12-16 补采 Go 的两个 build-tags 场景。共 123 个场景，539 次命令调用（含启动失败），9 次 crates.io HTTP 请求。点击管理器名称查看场景索引。每个管理器都包含 `missing/unavailable` 和低于支持下限的实机样本。

| 管理器                     | 实测版本                                                 | 场景 |
| -------------------------- | -------------------------------------------------------- | ---: |
| [bun](bun/README.md)       | 1.2.11, 1.2.12, 1.3.0, 1.4.0, 1.4.5                      |   13 |
| [cargo](cargo/README.md)   | 1.40.0, 1.41.0, 1.50.0, 1.51.0, 1.99.0, 1.100.0, 1.100.1 |   14 |
| [dotnet](dotnet/README.md) | 8.0.100, 8.0.200, 8.0.404, 9.0.100, 10.0.100, 10.0.404   |   11 |
| [go](go/README.md)         | 1.17.13, 1.18, 1.20.14, 1.21.0, 1.24.0, 1.25.0, 1.27.5   |   17 |
| [npm](npm/README.md)       | 7.24.2, 8.0.0, 8.19.4, 10.9.2, 11.0.0, 12.0.0, 12.2.0    |   17 |
| [pip](pip/README.md)       | 20.0.2, 20.1, 22.3.1, 23.0, 23.0.1, 24.3.1, 26.3         |   16 |
| [pipx](pipx/README.md)     | 1.15.0, 1.16.0, 1.17.14, 1.18.0, 1.19.2                  |   10 |
| [pnpm](pnpm/README.md)     | 10.30.0, 11.0.0, 11.0.0-rc.0, 11.1.0, 12.0.0, 12.21.0    |   12 |
| [uv](uv/README.md)         | 0.10.9, 0.10.10, 0.11.0, 0.12.0, 0.13.8                  |   13 |

## 未来单测只读样本

单测放在被测模块旁。调用真实的 `probe()`、`list()`、`checkUpdates(packages)`、`update(candidate)`，在进程、HTTP 和目录读取边界注入替身。**禁止在单测启动真实命令、联网、运行采集脚本或读取真实安装目录。** 未匹配的调用直接让测试失败。断言解析后的结果、过滤规则、升级参数及复查版本。

以 `管理器/版本/场景/commands.json` 为入口，按 `operation` 选取对应记录。同一场景可以提供多个独立接口的输入。有些记录刻意执行受限、失败或无变化的升级命令，不代表 ToolUp 应在无候选时继续升级。

- `setup` 只列准备命令。`packages` 是准备阶段的包规格，实际版本见首次列表。`config` 只记录相关开关，未列出的默认为关闭。
- `commands` 保留执行顺序。用 `executable`、`args`、关键 `env` 和 `stdin` 匹配调用。`command` 供阅读。`${ROOT}` 表示本次采集的临时根目录，原始输出中的绝对路径保持不变。替身可将输入路径映射到该占位符。
- `stdout`、`stderr` 是相对场景目录的文件名。按字节读取，包括空文件、末尾换行和原始表格。保留 `exitCode`、`signal`、`error` 的区别。`ENOENT` 启动失败没有退出码。npm 和 pnpm 的 outdated 可能在有候选时退出 1。
- Go 的 `files` 是工具目录清单。Cargo 的 `requests` 包含方法、URL、状态码和原始响应体文件名。用 `cargo/1.100.1/index` 的响应配合不同 rustc 版本测试版本过滤。

## 配置对照

| 设置             | 关闭                                                  | 开启                                                                                               |
| ---------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| npm 生命周期脚本 | [默认](npm/12.2.0/scripts-disabled/)                  | [允许](npm/12.2.0/scripts-enabled/)                                                                |
| Bun 信任脚本     | [受限](bun/1.4.5/range-restricted-untrusted/)         | [受限且信任](bun/1.4.5/range-restricted-trusted/)                                                  |
| pip 突破 PEP 668 | [跳过](pip/26.3/managed-skip/)                        | [用户目录升级](pip/26.3/managed-break/)                                                            |
| Go 下载工具链    | [local](go/1.24.0/toolchain-local/)                   | [auto](go/1.24.0/toolchain-auto/)                                                                  |
| Cargo 快速安装   | [编译](cargo/1.100.1/compile/)                        | [binstall](cargo/1.100.1/binstall/)                                                                |
| pnpm 忽略范围    | [默认](pnpm/12.21.0/basic/)                           | [latest](pnpm/12.21.0/range-ignored/)                                                              |
| Bun 忽略范围     | [默认](bun/1.4.5/range-restricted-untrusted/)         | [latest](bun/1.4.5/range-ignored-untrusted/) 和 [latest + trust](bun/1.4.5/range-ignored-trusted/) |
| uv 忽略范围      | [范围](uv/0.13.8/range/) 和 [固定](uv/0.13.8/pinned/) | [范围](uv/0.13.8/range-ignored/) 和 [固定](uv/0.13.8/pinned-ignored/)                              |

## 手工重采

先按管理器 README 准备指定版本的可执行文件。进入场景目录，按其中的 README 设置绝对路径并运行 `node prepare.mjs`。脚本会从空工作目录启动命令，准备临时 HOME、配置、缓存和安装目录，完成后清理环境。采集需要能访问对应公共包源，历史版本和外部服务可能发生变化。请仅在可信的开发环境执行，脚本可以编译程序、执行包的安装脚本和下载工具链。临时目录隔离不提供系统沙箱。

默认将预览写入另一个临时目录并打印路径。`--keep-temp` 额外保留安装现场。`--record` 替换当前场景的 `commands.json` 与 `output/`。写回后核对原始输出、命令、版本、个人信息及 README。Git 和 Prettier 已配置为保留输出原始字节。

## 已观察到的限制

- 本轮未采集原生 Windows 或 macOS。仅在实测输出出现时覆盖特定格式。Bun 取得了 ASCII 表格，未取得 Unicode 边框。npm 12 的损坏包样本出现缺失版本，未返回 `problems` 数组。
- .NET 10.0.404 拒绝包含两个命令的本地工具包，保留了失败输出。SDK 8 和 9 升级 dotnet-ef 失败，10 成功。`multi-source` 使用两个源名指向同一公共源。
- Cargo 版本边界使用真实历史 Cargo 搭配 rustc 1.100.1 和本地 registry，以隔离参数变化。公网对照使用 ripgrep 和 cargo-binstall 1.29.0。历史样本不能证明配套历史 rustc 可以编译新版 crate。
- pip 的 `python-old` 和 `no-pip` 归入目标版本组，分别只测旧解释器和缺少 pip。PEP 668 默认关闭时在探测后停止。`managed-break` 的初始包也在隔离副本中以允许突破限制的方式准备。
