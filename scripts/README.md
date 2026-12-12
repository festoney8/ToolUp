# 真实旧版包测试环境

`install-old-packages.mjs` 用于给 ToolUp 支持的全部包管理器安装旧版本包，以便在真实开发环境中手动验证扫描、更新检测、运行设置和升级流程。它不是 fixture 回放，会直接修改当前用户的全局包环境。

脚本不做交互确认。执行真实安装即表示同意覆盖开发机上已有的同名包；脚本不会恢复原有版本，也不会在结束时自动清理。

## 环境要求

- Linux 或 Windows。
- Node.js `^22.12.0 || >=24.0.0`。
- 已按需安装并加入 `PATH` 的包管理器：npm、pnpm、bun、pip、pipx、uv、go、cargo、dotnet。
- Windows 下 pip 优先使用 `python -m pip`，不可用时回退到 `py -3 -m pip`。
- 可访问 npm、PyPI、Go module proxy、crates.io 和 NuGet 的网络环境。
- 如需 Cargo 快速安装，建议预先安装 `cargo-binstall`；缺失时脚本回退到 `cargo install`，耗时可能明显增加。

脚本不负责安装缺失的包管理器，也不检查包管理器版本是否达到 ToolUp 的支持下限。

## 用法

无需交互，使用 `--managers` 指定一个或多个包管理器：

```sh
node scripts/install-old-packages.mjs --managers all
node scripts/install-old-packages.mjs --managers npm,pnpm,bun
node scripts/install-old-packages.mjs --managers pip
node scripts/install-old-packages.mjs --managers all --dry-run
```

不传 `--managers` 时，脚本会探测当前环境并安装到所有已发现的管理器。显式使用 `all` 或点名某个管理器时，缺失或探测失败的管理器会记为失败，其他已发现的管理器仍会继续处理。

参数：

| 参数                 | 说明                                                                                                        |
| -------------------- | ----------------------------------------------------------------------------------------------------------- |
| `--managers <value>` | 逗号分隔的管理器列表，不区分大小写；`all` 表示全部 9 个管理器。重复名称会去重，并按 ToolUp 的固定顺序执行。 |
| `--dry-run`          | 只打印原始安装命令，不执行安装。                                                                            |

退出码：

| 退出码 | 含义                                                   |
| ------ | ------------------------------------------------------ |
| `0`    | 所有选中的安装命令都以退出码 0 结束，或 dry-run 成功。 |
| `1`    | 至少一个包、管理器探测或显式选择的管理器失败。         |
| `2`    | 参数错误、未知管理器或脚本内置矩阵校验失败。           |

脚本正常运行时，每个包只输出一行结果，不输出安装命令、管理器标题、汇总或错误详情：

```text
npm install sharp@0.33.5: success
npm install prettier@3.6.2: failure
```

执行安装命令时子进程的 stdout 和 stderr 会被丢弃。

dry-run 只输出原始命令，每个命令一行，不附加管理器标题、结果或汇总：

```text
[dry run] npm install --global sharp@0.33.5
[dry run] pnpm add --global typescript@5.9.3
```

## 包矩阵

每个包管理器固定 4 个包，共 36 个顶层条目。包名、以及各包声明的顶层可执行命令在所有管理器之间互不重复。传递依赖可能在不同生态中复用，不受此约束限制。

| 管理器 | 旧版本包                                                                                                             | 主要覆盖场景                           |
| ------ | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| npm    | `sharp@0.33.5`、`prettier@3.6.2`、`rimraf@5.0.10`、`@types/ms@0.7.31`                                                | npm lifecycle scripts                  |
| pnpm   | `typescript@5.9.3`、`@parcel/watcher@2.5.1`、`axios@1.7.9`、`yargs@17.7.2`                                           | version range、ignored scripts         |
| bun    | `esbuild@0.27.0`、`@biomejs/biome@1.9.4`、`semver@6.3.1`、`tsx@4.19.0`                                               | trust lifecycle scripts、version range |
| pip    | `pyflakes==3.2.0`、`click==8.1.7`、`flake8==7.1.1`、`pytest==8.2.0`                                                  | PEP 668 break-system-packages          |
| pipx   | `cowsay==5.0`、`black==23.12.1`、`mypy==1.11.2`、`pylint==3.2.7`                                                     | 普通升级候选                           |
| uv     | `pygments>=2.18,<2.20`、`ruff==0.5.0`、`ty==0.0.107`、`httpie==3.2.2`                                                | version range                          |
| go     | `dlv@v1.24.0`、`stringer@v0.28.0`、`impl@v1.4.0`、`air@v1.61.7`                                                      | toolchain auto                         |
| cargo  | `ripgrep@14.1.0`、`fd-find@9.0.0`、`tokei@12.1.2`、`starship@1.20.1`                                                 | cargo-binstall                         |
| dotnet | `dotnet-ef@8.0.0`、`dotnet-counters@8.0.532401`、`dotnet-reportgenerator-globaltool@5.3.11`、`dotnet-serve@1.10.190` | 普通升级候选                           |

`sharp`、`@types/ms`、`@parcel/watcher`、`axios` 和 `click` 是库型包，不暴露顶层命令；仍作为列表和升级样例安装。脚本启动时会校验包名和已登记命令是否重复，矩阵后续被修改成重复项时会直接退出。

版本矩阵固定于 2026-12-13 已核验的 registry 版本。依赖或包管理器行为发生变化后，应重新核对旧版本是否仍可安装。
