# pip 26.3 / managed-skip

## 目标与接口

PEP 668 检测为 True，默认跳过整个环境。

`probe`

## 环境准备

Linux x64 / WSL，Node.js v26.13.0。Python 3.13.5。用 UV_EXE 指向 uv，以 PYTHON_EXE 指定对应解释器。3.8、3.11 可用独立 CPython。managed 场景复制 Debian 的 /usr/bin/python3 和 /usr/lib/python3.13，仅在副本创建标记并安装到临时用户目录。

初始包 `无预装工具`。配置 `{"breakSystemPackages": false}`。

在本目录替换下列绝对路径并执行。默认只生成临时结果。重采写回时追加 `--record`，保留环境时追加 `--keep-temp`。详见[采集约定](../../../README.md)。

```sh
PYTHON_EXE=/path/to/python UV_EXE=/path/to/uv node prepare.mjs
```

## 原始命令与观察结果

[完整参数、环境变量及准备命令](commands.json)。下列编号对应 [output](output/) 中分开的标准输出和错误输出。

`01-probe` · 退出码 0

```sh
python3 --version
```

`02-probe` · 退出码 0

```sh
python3 -m pip --version
```

`03-probe` · 退出码 0

```sh
python3 -c 'import sys, sysconfig, os; print(sys.prefix == sys.base_prefix and os.path.exists(os.path.join(sysconfig.get_path('\''stdlib'\''), '\''EXTERNALLY-MANAGED'\'')))'
```
