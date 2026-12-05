# pipx

## 文档链接

- https://pipx.pypa.io/stable/reference/cli.html
- https://pipx.pypa.io/stable/how-to/install-pipx.html
- https://pipx.pypa.io/stable/how-to/manage-installed-apps.html
- https://pipx.pypa.io/stable/how-to/pin-packages.html
- https://pipx.pypa.io/stable/reference/json-output.html
- https://pipx.pypa.io/stable/reference/exit-codes.html
- https://pipx.pypa.io/stable/reference/environment-variables.html
- https://pipx.pypa.io/stable/changelog.html
- https://peps.python.org/pep-0440/

## 执行环境

所有命令在系统临时目录下新建的空目录中执行。

所有命令使用下列临时环境变量：

- `PIPX_USE_EMOJI=0` 关闭人类可读输出里的 emoji

## 版本检测

### 版本查看

非零退出或无法解析版本号时，视为无 pipx 环境。

```shell
pipx --version
```

输出形如

```
1.19.2
0.15.0.0
1.1.0.rc0
```

整行按 PEP 440 校验，匹配失败视为无 pipx 环境。

### 版本比对

pipx 版本按 PEP 440 解析后比较大小。

## 环境限制

- 系统：全系统
- pipx：1.16.0 及以上

## 升级命令

```shell
pipx upgrade <PACKAGE> --output json
```

### 升级结果

升级输出形如

```json
{
  "command": [
    "upgrade"
  ],
  "data": { ... },
  "errors": [],
  "exit_code": 0,
  "pipx_result_version": "1",
  "status": "success"
}
```

用 status = success 判断是否成功。

## 列表命令

```shell
pipx list --output json
```

输出形如。已去除无用字段

- `venvs` 的键是环境名，每个环境下的 `metadata` 包含安装信息
- 关注 `metadata.main_package`：`package` 是包名，`package_version` 是版本
  - 不得更新 pin=true 的包
  - 不得更新 suffix 不为空的包
  - 不得更新 `metadata.injected_packages` 不为空的包，这些是通过 `pipx inject` 注入的包
  - 不得更新包名 `pipx` 的项

```json
{
    "pipx_spec_version": "0.1",
    "venvs": {
        "cowsay": {
            "metadata": {
                "backend": "uv",
                "environment": "cowsay",
                "injected_packages": {},
                "main_package": {
                    "package": "cowsay",
                    "package_or_url": "cowsay==5.0",
                    "package_version": "5.0",
                    "pinned": false,
                    "pip_args": [],
                    "suffix": ""
                },
                "python_version": "Python 3.14.10"
            }
        },
        "flake8": {
            "metadata": {
                "backend": "uv",
                "environment": "flake8",
                "injected_packages": {},
                "main_package": {
                    "package": "flake8",
                    "package_or_url": "flake8==3.7.7",
                    "package_version": "3.7.7",
                    "pinned": true,
                    "pip_args": [],
                    "suffix": ""
                }
            }
        },
        "numpy": {
            "metadata": {
                "backend": "uv",
                "environment": "numpy",
                "injected_packages": {},
                "main_package": {
                    "package": "numpy",
                    "package_or_url": "numpy",
                    "package_version": "2.5.5",
                    "pinned": false,
                    "pip_args": [],
                    "suffix": ""
                }
            }
        },
        "ruff": {
            "metadata": {
                "backend": "uv",
                "environment": "ruff",
                "injected_packages": {},
                "main_package": {
                    "package": "ruff",
                    "package_or_url": "ruff==0.0.171",
                    "package_version": "0.0.171",
                    "pinned": false,
                    "pip_args": [],
                    "suffix": ""
                }
            }
        },
        "tldr": {
            "metadata": {
                "backend": "uv",
                "environment": "tldr",
                "injected_packages": {},
                "main_package": {
                    "package": "tldr",
                    "package_or_url": "tldr",
                    "package_version": "3.4.4",
                    "pinned": false,
                    "pip_args": [],
                    "suffix": ""
                }
            }
        },
        "ty": {
            "metadata": {
                "backend": "uv",
                "environment": "ty",
                "injected_packages": {},
                "main_package": {
                    "package": "ty",
                    "package_or_url": "ty",
                    "package_version": "0.0.107",
                    "pinned": false,
                    "pip_args": [],
                    "suffix": ""
                }
            }
        }
    }
}
```

## 更新检测

```shell
pipx list --outdated --output json
```

输出形如

```json
{
  "command": [
    "list"
  ],
  "data": {
    "packages": [
      {
        "environment": "cowsay",
        "injected": false,
        "latest_version": "6.1",
        "package": "cowsay",
        "pinned": false,
        "version": "5.0"
      },
      {
        "environment": "flake8",
        "injected": false,
        "latest_version": "7.5.0",
        "package": "flake8",
        "pinned": true,
        "version": "3.7.7"
      },
      {
        "environment": "ruff",
        "injected": false,
        "latest_version": "0.17.6",
        "package": "ruff",
        "pinned": false,
        "version": "0.0.171"
      },
      {
        "environment": "ty",
        "injected": false,
        "latest_version": "1.2.0",
        "package": "ty",
        "pinned": false,
        "version": "0.0.107"
      }
    ],
    "packages_checked": 6,
    "skipped": []
  },
  "errors": [],
  "exit_code": 0,
  "pipx_result_version": "1",
  "status": "success"
}
```

- 解析 stdout 里的 JSON
- `data.packages` 的每一项：
  - `package`：包名，可能带后缀。这个值就是 `pipx upgrade` 的参数
  - `version`、`latest_version`：当前版本和目标版本
  - `pinned`：为 `true` 时不得升级
  - `injected`：为 `true` 的是注入包，跳过
- 没有更新时 `data.packages` 为 `[]`
- 和 list 取交集的更新

## 不得更新的包

- pip
- pipx
- uv
