# uv 0.13.8 / unconstrained

## 目标与接口

临时索引先仅提供 2.18.0，随后加入 2.21.0。无 required 约束时应升级成功。

`probe, list, checkUpdates, update, recheck`

## 环境准备

Linux x64 / WSL，Node.js v26.13.0。可在独立 Python 环境安装指定 uv 并选择 bin/uv。unconstrained 另需系统 python3 -m pip download。

初始包 `pygments`。配置 `{"ignoreVersionRange": false}`。

在本目录替换下列绝对路径并执行。默认只生成临时结果。重采写回时追加 `--record`，保留环境时追加 `--keep-temp`。详见[采集约定](../../../README.md)。

```sh
FIXTURE_EXE=/path/to/uv node prepare.mjs
```

## 原始命令与观察结果

[完整参数、环境变量及准备命令](commands.json)。下列编号对应 [output](output/) 中分开的标准输出和错误输出。

`01-probe` · 退出码 0

```sh
uv self version --short
```

`02-list` · 退出码 0

```sh
uv tool list --show-version-specifiers
```

`03-checkUpdates` · 退出码 0

```sh
uv tool list --outdated --show-version-specifiers
```

`04-update` · 退出码 0

```sh
uv tool upgrade --no-progress pygments
```

`05-recheck` · 退出码 0

```sh
uv tool list --show-version-specifiers
```
