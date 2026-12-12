# pnpm

## 文档链接

- https://pnpm.io/cli/update
- https://pnpm.io/cli/list
- https://pnpm.io/cli/outdated
- https://pnpm.io/global-packages
- https://github.com/pnpm/pnpm/releases

## 执行环境

所有命令在系统临时目录下新建的空目录中执行。

所有命令使用下列临时环境变量：

- `NO_COLOR=1` 不输出彩色文字

## 环境检测

### 版本查看

非零退出或无法解析版本号时，视为无 pnpm 环境。

```shell
pnpm --version
```

输出形如

```
12.21.0
```

或者

```
11.0.0-rc.0
```

find version 寻找 semver，失败视为无 pnpm 环境。

### 版本比对

pnpm 版本按 SemVer 解析 valid 后比较大小。

### 环境限制

- 系统：全系统
- pnpm：11.1.0 及以上
- 不支持 sudo 用户使用 pnpm v12

## 升级命令

- 只接受包名，不能带版本号或范围
- 当用户允许不被安装时版本范围限制时，使用 `--latest` 参数
- 使用 `</dev/null` 避免命令行交互，win 系统 powershell 用 `$null | xxx`

```shell
pnpm update --reporter=ndjson -g [--latest] <PACKAGE> </dev/null
```

### 升级结果

- 分别按行解析 stdout、stderr 中的 ndjson

- 非零退出是失败

- 出现 `ERR_PNPM_` 或 `ERR!` 关键词是失败

- exitcode = 0 时，解析 ndjson 输出中，包含 `"name":"pnpm:ignored-scripts"` 的行的 packageNames 字段

  ```json
  {
    "time": 1796694508256,
    "hostname": "PC",
    "pid": 61985,
    "name": "pnpm:ignored-scripts",
    "level": "debug",
    "packageNames": ["esbuild@0.28.2"]
  }
  ```

  packageNames 列表非空则表示：升级成功，但需要用户手动处理 pnpm 生命周期脚本问题。

- exitcode = 0 时其余情况视为成功

## 列表命令

```shell
pnpm list -g --json
```

输出在 stdout，形如（已去除无用字段）

```json
[
  {
    "path": "/home/user/.local/share/pnpm/global/v11",
    "private": true,
    "dependencies": {
      "axios": {
        "from": "axios",
        "version": "1.21.1",
        "path": "/home/user/.local/share/pnpm/global/v11/bce2-18ea6dbe4e0dd462-0/node_modules/axios"
      },
      "esbuild": {
        "from": "esbuild",
        "version": "0.28.2",
        "path": "/home/user/.local/share/pnpm/global/v11/78a9e-18eaf1ad863a7175-0/node_modules/esbuild"
      },
      "pnpm": {
        "from": "pnpm",
        "version": "12.21.0",
        "path": "/home/user/.local/share/pnpm/global/v11/ca4f-18ea6e2d0eb4b030-0/node_modules/pnpm"
      },
      "semver6": {
        "from": "semver",
        "version": "6.3.2",
        "path": "/home/user/.local/share/pnpm/global/v11/4f4c8-18eb82c417b46232-0/node_modules/semver6"
      }
    }
  }
]
```

- `dependencies` 缺失或为空表示没有工具
- `dependencies` 的键是安装名，值中的 `from` 是实际包名，`version` 是当前版本
- 别名包：键与 `from` 不同时 warn 跳过
- `from` 或 `version` 缺失时 warn 跳过

## 更新检测

```shell
pnpm outdated -g --format json
```

```json
{
  "axios": {
    "current": "1.21.1",
    "latest": "1.22.0",
    "wanted": "1.21.1",
    "isDeprecated": false,
    "dependencyType": "dependencies"
  },
  "pnpm": {
    "current": "12.21.0",
    "latest": "12.26.0",
    "wanted": "12.21.0",
    "isDeprecated": false,
    "dependencyType": "dependencies"
  },
  "semver": {
    "current": "6.3.2",
    "latest": "7.8.6",
    "wanted": "6.3.2",
    "isDeprecated": false,
    "dependencyType": "dependencies"
  }
}
```

- 不要信任 exit code
- stdout 中可能有非 json 行，应判断json内容首尾
- 解析 stdout 中的 JSON；解析失败视为未获取到新版
- 没有更新时输出 `{}`
- 本地目录等非 registry 来源不会出现在结果中
- 键是实际包名，不是安装名。只处理键与工具列表中的包名完全相同、且 `current` 与列表版本一致的项
- `latest` 缺失或无法按 SemVer 解析时 warn 跳过
- `latest` 不高于列表版本时跳过
- 忽略 `wanted`、`isDeprecated`、`dependencyType`
- 和筛选后的 list 取交集的包才能更新

## 不得更新的包

- npm
- pnpm
- bun
- yarn
