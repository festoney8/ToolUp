# ToolUp

[![npm version](https://img.shields.io/npm/v/@festoney8/toolup.svg?style=flat-square)](https://www.npmjs.com/package/@festoney8/toolup) [![npm license](https://img.shields.io/npm/l/@festoney8/toolup.svg?style=flat-square)](https://www.npmjs.com/package/@festoney8/toolup)

English | [简体中文](README_CN.md)

ToolUp can update **global tools** from these package managers to latest:

**npm / pnpm / bun / pip / pipx / uv / cargo / go / dotnet**

It detects env, checks updates, and lets you choose which to update.

<a href="https://asciinema.org/a/GsJtTrEH2EsAzJn5" target="_blank"><img src="https://asciinema.org/a/GsJtTrEH2EsAzJn5.svg" /></a>

## Install / upgrade

```shell
npm i -g @festoney8/toolup
```

Then run `toolup`.

## Quick start

```shell
npx @festoney8/toolup
```

## Supported package managers

ToolUp only handles globally installed tools. It skips local, editable, pinned, and other non-registry sources that cannot be updated safely.

### Tips

- Recommended: use **uv** to manage all Python ecosystem tools.
- Recommended: use **npm** to manage all JavaScript ecosystem tools.
- **pnpm** is not recommended for managing global tools because it has some bugs.
- On Linux and macOS, **pip** is not recommended for managing global tools.

### Version

| Package manager | Installation method         | Minimum version        |
| --------------- | --------------------------- | ---------------------- |
| npm             | `npm install -g <pkg>`      | npm 8+                 |
| pnpm            | `pnpm add -g <pkg>`         | pnpm 11.1.0+           |
| bun             | `bun add -g <pkg>`          | bun 1.2.12+            |
| pip             | `pip install <pkg>`         | Python 3.8+, pip 20.1+ |
| pipx            | `pipx install <pkg>`        | pipx 1.16.0+           |
| uv              | `uv tool install <pkg>`     | uv 0.10.10+            |
| go              | `go install <pkg>`          | go 1.18+               |
| cargo           | `cargo install <pkg>`       | cargo 1.41+            |
| dotnet          | `dotnet tool install <pkg>` | dotnet 8.0.200+        |

## Run settings

ToolUp only shows settings that apply to the selected package managers and their installed versions.

| Option                           | When shown                            | Effect                                                                  |
| -------------------------------- | ------------------------------------- | ----------------------------------------------------------------------- |
| npm: allow lifecycle scripts     | npm 12+                               | Allow npm to run lifecycle scripts during updates                       |
| bun: trust lifecycle scripts     | bun                                   | Add `--trust` to bun updates that need trusted packages                 |
| pip: allow break system packages | Externally managed Python environment | Allow updates in PEP 668 environments; otherwise pip is skipped         |
| go: allow auto download          | go 1.21+                              | Use `GOTOOLCHAIN=auto` when a tool requires another go toolchain        |
| cargo: use cargo-binstall        | `cargo-binstall` is installed         | Use the faster `cargo binstall` installation path when conditions allow |
| pnpm: ignore version limit       | pnpm                                  | Ignore the version range specified when the tool was installed          |
| bun: ignore version limit        | bun                                   | Ignore the version range specified when the tool was installed          |
| uv: ignore version limit         | uv                                    | Ignore the version range specified when the tool was installed          |

## Upgrade report

After the update queue finishes, ToolUp checks the actual installed version of every tool it attempted to update.

| Status        | Meaning                                                                    |
| ------------- | -------------------------------------------------------------------------- |
| Success       | Update succeeded                                                           |
| Failed        | Update failed, or the tool could not be updated                            |
| Limited       | Update succeeded, but the installed version is still below the target      |
| Manual action | Tool updated, but the package manager blocked lifecycle or install scripts |

## Logs

Command details and diagnostics are written to a log file to avoid cluttering the terminal.

The log path is shown when a run finishes and when an error occurs. ToolUp removes log files older than three days at startup.

## Development

```shell
bun run test
bun run typecheck
bun run dev
```

## Documentation

Product design and package-manager operation conventions are documented in the [design documentation](docs/design/项目设计.md) (Chinese).

## References

- https://github.com/vercel-labs/skills
- https://github.com/Devolutions/UniGetUI
