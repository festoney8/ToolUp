# cargo 1.100.1 / binstall

## 目标与接口

检测到 binstall 并启用快速安装，复查 ripgrep 从 13.0.0 升至 16.0.0。

`probe, list, update, recheck, checkUpdates`

## 环境准备

Linux x64 / WSL，Node.js v26.13.0。使用独立 Cargo 二进制和真实 rustc 路径，避免 rustup 代理。此次统一使用 rustc 1.100.1。需要 tar、系统链接器，mixed 另用 Git。

初始包 `ripgrep@13.0.0`。配置 `{"useBinstall": true}`。

在本目录替换下列绝对路径并执行。默认只生成临时结果。重采写回时追加 `--record`，保留环境时追加 `--keep-temp`。详见[采集约定](../../../README.md)。

```sh
FIXTURE_EXE=/path/to/cargo RUSTC_EXE=/path/to/rustc BINSTALL_EXE=/path/to/cargo-binstall node prepare.mjs
```

## 原始命令与观察结果

[完整参数、环境变量及准备命令](commands.json)。下列编号对应 [output](output/) 中分开的标准输出和错误输出。

`01-probe` · 退出码 0

```sh
cargo --version
```

`02-probe` · 退出码 0

```sh
cargo binstall -h
```

`03-list` · 退出码 0

```sh
cargo install --list
```

`04-update` · 退出码 0

```sh
cargo binstall ripgrep --version 16.0.0
```

`05-recheck` · 退出码 0

```sh
cargo install --list
```

`GET https://index.crates.io/ri/pg/ripgrep` · [HTTP 200](output/ripgrep.body)
