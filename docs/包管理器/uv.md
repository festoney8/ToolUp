# uv tool

## 文档链接

- https://docs.astral.sh/uv/reference/cli/
- https://docs.astral.sh/uv/guides/tools/
- https://docs.astral.sh/uv/concepts/tools/
- https://docs.astral.sh/uv/reference/storage/
- https://docs.astral.sh/uv/reference/policies/versioning/
- https://peps.python.org/pep-0440/

## 执行环境

所有命令在系统临时目录下新建的空目录中执行。

所有命令使用下列临时环境变量：

- `UV_NO_PROGRESS=1` 关闭下载和解析进度
- `NO_COLOR=1` 关闭颜色

## 版本检测

### 版本查看

```shell
uv self version --short
```

输出形如

```
0.13.8
0.10.10
0.13.13
0.11.7 (x86_64-unknown-linux-gnu)
```

- 只解析 stdout 第一行
- 非零退出或无法解析版本号时，视为无 uv 环境
- 空格分割，取第一部分 trim 后按 PEP 440 校验

### 版本比对

uv 版本按 PEP 440 解析后比较大小。

## 环境限制

- 系统：全系统
- uv：0.10.10 及以上

## 升级命令

- `<PACKAGE>` 用更新检测结果里的包名
- 会升级到受到 required 限制下的最新可用版本

```shell
uv tool upgrade --no-progress <PACKAGE>
```

当用户允许不被 required 限制目标版本范围时，使用这一命令升级

```shell
uv tool install --upgrade --no-progress <PACKAGE>
```

### 升级结果

使用 exitcode 判断是否成功，非零失败，零成功。

## 列表命令

```shell
uv tool list --show-version-specifiers
```

输出形如

```
pygments v2.21.0
- pygmentize

toolup-fixture v0.2.0 [required: >=0.1.0]
- toolup-fixture
```

- 每个工具第一行是 `<包名> v<版本> [required: <specifier>]`，最后的 `[required: ...]` 可能不存在
- 以 `- ` 开头的是该工具提供的可执行文件，忽略这些行
- specifier 不是合法的 PEP 440 版本约束时跳过

解析用正则，逐行匹配

```
^(?P<package>[a-zA-Z0-9](?:[a-zA-Z0-9._-]*[a-zA-Z0-9])?)\sv(?P<version>\S+)(?:\s\[required:\s*(?P<specifier>[^\]]+?)\])?$
```

## 更新检测

```shell
uv tool list --outdated --show-version-specifiers
```

有更新时输出形如

```
docling v2.155.0 [latest: 2.156.0]
- docling
- docling-tools
httpie v2.6.0 [required: >=2, <3] [latest: 3.2.4]
- http
- https
pygments v2.18.0 [required: ==2.18.0] [latest: 2.21.0]
- pygmentize
ty v1.0.0 [latest: 1.2.0]
- ty
```

带版本约束时输出形如

```
pygments v2.18.0 [required: ==2.18.0] [latest: 2.21.0]
- pygmentize
```

```
pygments v2.19.2 [required: >=2.18, <2.20] [latest: 2.21.0]
- pygmentize
```

```
toolup-fixture v0.1.0 [required: >=0.1.0] [latest: 0.2.0]
- toolup-fixture
```

解析用正则，逐行匹配，`required` 可能不存在

```
^(?P<package>[a-zA-Z0-9](?:[a-zA-Z0-9._-]*[a-zA-Z0-9])?)\sv(?P<current_version>\S+)(?:\s\[required:\s*(?P<specifier>.+?)\])?\s\[latest:\s*(?P<latest_version>[^\]]+)\]$
```

## 不得更新的包

- pip
- pipx
- uv
