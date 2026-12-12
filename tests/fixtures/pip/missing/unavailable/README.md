# pip missing / unavailable

## 目标与接口

空 PATH 下探测应得到 ENOENT，停止操作。

`probe`

## 环境准备

Linux x64 / WSL，Node.js v26.13.0。脚本创建空 PATH，无需安装管理器或联网。

初始包 `无预装工具`。配置 `默认设置`。

在本目录替换下列绝对路径并执行。默认只生成临时结果。重采写回时追加 `--record`，保留环境时追加 `--keep-temp`。详见[采集约定](../../../README.md)。

```sh
node prepare.mjs
```

## 原始命令与观察结果

[完整参数、环境变量及准备命令](commands.json)。下列编号对应 [output](output/) 中分开的标准输出和错误输出。

`01-probe` · ENOENT

```sh
python3 --version
```

`02-probe` · ENOENT

```sh
python --version
```
