# ToolUp

[![npm version](https://img.shields.io/npm/v/@festoney8/toolup.svg?style=flat-square)](https://www.npmjs.com/package/@festoney8/toolup) [![npm license](https://img.shields.io/npm/l/@festoney8/toolup.svg?style=flat-square)](https://www.npmjs.com/package/@festoney8/toolup)

[English](README.md) | 简体中文

ToolUp 能让这些包管理器安装的 **全局工具** 升级到最新版：

**npm / pnpm / bun / pip / pipx / uv / cargo / go / dotnet**

它会探测环境、检查新版，由你指定要更新的工具。

<a href="https://asciinema.org/a/GsJtTrEH2EsAzJn5" target="_blank"><img src="https://asciinema.org/a/GsJtTrEH2EsAzJn5.svg" /></a>

## 安装/升级

```shell
npm i -g @festoney8/toolup
```

输入命令 `toolup` 即可运行

## 快速运行

```shell
npx @festoney8/toolup
```

## 包管理器支持

ToolUp 只处理全局安装的工具。对于无法安全更新的本地、可编辑、pin 版本及其他非 registry 来源，ToolUp 会跳过。

### 建议

- 推荐用 **uv** 管理所有 Python 生态的工具
- 推荐用 **npm** 管理所有 Javascript 生态的工具
- 不推荐用 **pnpm** 管理全局工具，因其 bug 较多
- 对于 Linux/macOS 系统，不推荐用 **pip** 管理全局工具

### 版本

| 包管理器 | 工具安装方式                | 最低版本               |
| -------- | --------------------------- | ---------------------- |
| npm      | `npm install -g <pkg>`      | npm 8+                 |
| pnpm     | `pnpm add -g <pkg>`         | pnpm 11.1.0+           |
| bun      | `bun add -g <pkg>`          | bun 1.2.12+            |
| pip      | `pip install <pkg>`         | python 3.8+、pip 20.1+ |
| pipx     | `pipx install <pkg>`        | pipx 1.16.0+           |
| uv       | `uv tool install <pkg>`     | uv 0.10.10+            |
| go       | `go install <pkg>`          | go 1.18+               |
| cargo    | `cargo install <pkg>`       | cargo 1.41+            |
| dotnet   | `dotnet tool install <pkg>` | dotnet 8.0.200+        |

## 运行设置

ToolUp 只会显示适用于所选包管理器及其已安装版本的设置。

| 选项                       | 显示条件                | 作用                                            |
| -------------------------- | ----------------------- | ----------------------------------------------- |
| npm：允许生命周期脚本      | npm 12+                 | 允许 npm 在更新时执行生命周期脚本               |
| bun：信任生命周期脚本      | bun                     | 为需要信任的 bun 更新添加 `--trust`             |
| pip：允许打破系统包限制    | python 环境受外部管理   | 允许在 PEP 668 环境中更新；未开启时跳过 pip     |
| go：允许自动下载           | go 1.21+                | 工具需要其他 go 工具链时使用 `GOTOOLCHAIN=auto` |
| cargo：使用 cargo-binstall | 已安装 `cargo-binstall` | 条件允许时使用更快的 `cargo binstall` 安装      |
| pnpm：忽略版本限制         | pnpm                    | 忽略安装时指定的版本范围限制                    |
| bun：忽略版本限制          | bun                     | 忽略安装时指定的版本范围限制                    |
| uv：忽略版本限制           | uv                      | 忽略安装时指定的版本范围限制                    |

## 升级报告

更新队列结束后，ToolUp 会重新检查每个尝试升级的工具实际安装的版本。

| 状态          | 含义                                               |
| ------------- | -------------------------------------------------- |
| Success       | 更新成功                                           |
| Failed        | 更新失败，或工具无法更新                           |
| Limited       | 更新成功，但已安装版本仍低于目标版本               |
| Manual action | 工具已更新，但包管理器拦截了生命周期脚本或安装脚本 |

## 日志

命令详情和诊断信息会写入日志文件，避免占据终端。

运行结束和出错时会显示日志路径。ToolUp 启动时会清理 3 天前的日志文件。

## 开发

```shell
bun run test
bun run typecheck
bun run dev
```

## 文档

产品设计和包管理器操作约定见[设计文档](docs/design/项目设计.md)。

## 参考

- https://github.com/vercel-labs/skills
- https://github.com/Devolutions/UniGetUI
