# pip

## 文档链接

- https://pip.pypa.io/en/stable/cli/pip_install/
- https://pip.pypa.io/en/stable/cli/pip_list/
- https://pip.pypa.io/en/stable/cli/pip/
- https://peps.python.org/pep-0440/
- https://peps.python.org/pep-0503/
- https://peps.python.org/pep-0602/
- https://peps.python.org/pep-0610/
- https://peps.python.org/pep-0668/

## 执行环境

所有命令在系统临时目录下新建的空目录中执行。

所有命令使用下列临时环境变量：

- `PIP_NO_INPUT=1`
- `PIP_NO_COLOR=1`
- `PIP_DISABLE_PIP_VERSION_CHECK=1` 关闭 pip 自身的升级提示；pip 9 会把提示写在 stdout，混进 JSON 输出
- `PIP_PROGRESS_BAR=off` 关闭下载进度条
- `PIP_BREAK_SYSTEM_PACKAGES=1`
  - 只在升级操作时按需使用
  - PEP 668 环境且 pip >= 23.0 时，根据用户设置中是否遵守 PEP 668，遵守时会默认拦截 pip install

## 版本检测

非零退出或无法解析版本号时，视为无 python/pip 环境。

### Python 版本

- Windows 使用 `python --version`
- Linux/macOS 先尝试 `python3 --version`，再尝试 `python --version`；后续一律使用第一个能解析出版本号的命令

输出形如

```
Python 3.13.5
```

解析 stdout，去掉前缀，用 PEP 440 解析版本号。

### pip 版本

```shell
python3 -m pip --version
python -m pip --version
```

输出形如

```
pip 26.3 from /home/user/.local/lib/python3.13/site-packages/pip (python 3.13)
```

- 解析 stdout
- 输出固定为 `pip <版本> from <安装路径> (python <Python 版本>)`
- 按空格分隔，取第二段作为版本号

### 版本比对

Python 版本和 pip 版本都按 PEP 440 解析、比较。

## PEP 668 检测

- 仅 pip >= 23.0.1 需要检测，更早的 pip 不认识 `EXTERNALLY-MANAGED`
- 下面的 `python3` 替换为已确定的解释器
- 输出 `True` 表示当前 Python 是受外部管理的系统环境，`False` 表示不受限
- 用户同意忽略限制时，升级命令加环境变量 `PIP_BREAK_SYSTEM_PACKAGES=1`
- 用户不同意时不管理该 pip 环境的检查和升级操作

```shell
python3 -c "import sys, sysconfig, os; print(sys.prefix == sys.base_prefix and os.path.exists(os.path.join(sysconfig.get_path('stdlib'), 'EXTERNALLY-MANAGED')))"
```

## 环境限制

- 系统：全系统
- Python：3.8 及以上
- pip：20.1 及以上

## 升级命令

- 明确指定包名和版本号
- 不解析升级命令的输出

```shell
python3 -m pip install [--user] --upgrade <PACKAGE>==<VERSION>
```

### 升级结果

使用 exitcode 判断是否成功，非零失败，零成功。

## 列表命令

### 列出包名

执行 python -c 脚本，过滤出：

- INSTALLER 必须是 pip
- 不是 direct URL 来源
- 必须注册至少一个 console_scripts 入口点

```python
import importlib.metadata as metadata
import json

packages = {
    dist.metadata["Name"]: dist.version
    for dist in metadata.distributions()
    if dist.read_text("direct_url.json") is None
    and (dist.read_text("INSTALLER") or "").strip() == "pip"
    and any(e.group == "console_scripts" for e in dist.entry_points)
}

print(json.dumps(packages))
```

输出一行 json，形如

```json
{
  "pyflakes": "4.1.0",
  "argcomplete": "3.8.0",
  "mitmproxy": "12.3.1",
  "fonttools": "4.68.0",
  "Flask": "3.1.3",
  "flake8": "7.5.0",
  "chardet": "7.7.0",
  "idna": "3.20",
  "charset-normalizer": "3.5.2",
  "pip": "26.3",
  "pycodestyle": "2.15.0",
  "cffi": "2.1.1"
}
```

### 区分 user 和 no user

```shell
python3 -m pip list --user --format json
```

这些包在升级时要加上 `--user` 参数

### 筛选包名

列出 editable 的包

```shell
python3 -m pip list -e --format json
```

将这些包剔除，不得升级

### 不得更新的包

将这些包剔除，不得升级

- pip
- pipx
- uv

## 更新检测

```shell
python3 -m pip list --outdated --exclude-editable --format json
```

- 输出一行 json 数组，没有更新时输出 `[]`
- 这行 json 可能不在首行，尝试逐行解析 stdout
- 输出解析失败视为没有更新，warn跳过
- 与列表命令的包名按 PEP 503 规范化后匹配

输出展开后形如

```json
[
  {
    "name": "Pygments",
    "version": "2.18.0",
    "latest_version": "2.21.0",
    "latest_filetype": "wheel"
  },
  {
    "name": "cowsay",
    "version": "5.0",
    "latest_version": "6.1",
    "latest_filetype": "wheel"
  }
]
```
