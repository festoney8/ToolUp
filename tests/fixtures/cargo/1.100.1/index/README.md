# cargo 1.100.1 / index

## 目标与接口

按包名长度验证四种路径。对原始 JSON Lines 排除撤回、预发布和超出 rustc 能力的版本，另处理 HTTP 404。

`probe, checkUpdates`

## 环境准备

Linux x64 / WSL，Node.js v26.13.0。使用独立 Cargo 二进制和真实 rustc 路径，避免 rustup 代理。此次统一使用 rustc 1.100.1。需要 tar、系统链接器，mixed 另用 Git。

初始包 `无预装工具`。配置 `{"useBinstall": false}`。

在本目录替换下列绝对路径并执行。默认只生成临时结果。重采写回时追加 `--record`，保留环境时追加 `--keep-temp`。详见[采集约定](../../../README.md)。

```sh
FIXTURE_EXE=/path/to/cargo RUSTC_EXE=/path/to/rustc node prepare.mjs
```

## 原始命令与观察结果

[完整参数、环境变量及准备命令](commands.json)。下列编号对应 [output](output/) 中分开的标准输出和错误输出。

`01-probe` · 退出码 0

```sh
cargo --version
```

`02-probe` · 退出码 101

```sh
cargo binstall -h
```

`GET https://index.crates.io/1/a` · [HTTP 200](output/a.body)

`GET https://index.crates.io/2/rg` · [HTTP 200](output/rg.body)

`GET https://index.crates.io/3/l/log` · [HTTP 200](output/log.body)

`GET https://index.crates.io/se/mv/semver` · [HTTP 200](output/semver.body)

`GET https://index.crates.io/to/ol/toolup-missing-crate-202612` · [HTTP 404](output/toolup-missing-crate-202612.body)
