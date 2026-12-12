# pipx 1.15.0 / unsupported-version

## 目标与接口

拒绝低于支持下限的环境，后续不得安装。

`probe`

## 环境准备

Linux x64 / WSL，Node.js v26.13.0。在独立 Python 3.13 环境安装指定 pipx，选择环境的 bin/pipx。系统需支持 venv 和 pip。

初始包 `无预装工具`。配置 `默认设置`。

在本目录替换下列绝对路径并执行。默认只生成临时结果。重采写回时追加 `--record`，保留环境时追加 `--keep-temp`。详见[采集约定](../../../README.md)。

```sh
FIXTURE_EXE=/path/to/pipx node prepare.mjs
```

## 原始命令与观察结果

[完整参数、环境变量及准备命令](commands.json)。下列编号对应 [output](output/) 中分开的标准输出和错误输出。

`01-probe` · 退出码 0

```sh
pipx --version
```
