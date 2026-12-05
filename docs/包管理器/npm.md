# npm

## 文档链接

- https://docs.npmjs.com/cli/v12/commands/npm-ls
- https://docs.npmjs.com/cli/v12/commands/npm-update
- https://docs.npmjs.com/cli/v12/commands/npm-outdated
- https://docs.npmjs.com/cli/v12/commands/npm-approve-scripts
- https://docs.npmjs.com/about-semantic-versioning/
- https://github.com/npm/cli/blob/latest/CHANGELOG.md

## 执行环境

所有命令在系统临时目录下新建的空目录中执行。

所有命令使用下列临时环境变量：

- `NPM_CONFIG_YES=true` 自动确认所有提示
- `NPM_CONFIG_PROGRESS=false` 不显示进度条
- `NPM_CONFIG_FUND=false` 不显示广告
- `NPM_CONFIG_UPDATE_NOTIFIER=false` 关闭 npm 自身的升级提示
- `NPM_CONFIG_COLOR=false` 关闭颜色
- `npm_config_dangerously_allow_all_scripts=true` npm >= 12 的 install/update 操作，按用户要求使用，用于解决 allow script 问题

## 环境限制

- 系统：全系统
- npm：v7 及以上

## 版本检测

### 版本查看

非零退出或无法解析版本号时，视为无 npm 环境。

```shell
npm --version
```

输出形如

```
12.2.3
```

整行 trim 后按 SemVer 校验，失败视为无 npm 环境。

### 版本比对

npm 版本按 SemVer 解析后比较大小。

## 升级命令

- 只接受包名
- 按需使用 `npm_config_dangerously_allow_all_scripts=true` 环境变量

```shell
npm update -g <PACKAGE>
```

### 升级结果

- 非零退出是升级失败
- 出现 `npm error` / `ERR!` 是失败
- exitcode = 0 并且 npm 12+ 时，如果用户没有允许生命周期脚本构建，出现关键词 `npm warn install-scripts` 表示安装完成但出现了拦截，要提示用户手动解决生命周期脚本问题。npm < 12 则不需要提示。
- exitcode = 0 时，其余情况视为成功

### 升级结果

- 非零退出是升级失败
- 打印 `error:` 开头的行表示升级失败
- exitcode = 0 时
  - 在不使用 `--trust` 时，打印包含 `bun pm untrusted` 的内容表示安装成功，但出现了生命周期脚本拦截，要提示用户手动解决问题
  - 其余情况视为成功

## 列表命令

```shell
npm ls -g --depth=0 --json
```

输出形如

```json
{
  "name": "lib",
  "dependencies": {
    "@colbymchenry/codegraph": {
      "version": "1.6.7",
      "overridden": false
    },
    "axios": {
      "version": "1.21.1",
      "overridden": false
    },
    "eslint": {
      "version": "10.16.0",
      "overridden": false
    },
    "npm": {
      "version": "12.2.3",
      "overridden": false
    }
  }
}
```

- `dependencies` 的键是包名，取每一项的 `version`
- 忽略 `npm` 包，不升级包管理器自身
- 没有 `version` 字段的项，warn 跳过
- 带 `resolved` 字段的是本地目录等非 registry 来源，warn 跳过
- 有问题的包（缺失、无效等）会带 `problems` 数组，warn 跳过
- 命令报错或 JSON 解析失败时 warn 跳过

## 更新检测

```shell
npm outdated -g --json
```

输出形如。不要信任 exit code。

没有更新时输出 `{}`；空对象或解析失败视为未获取到新版。

```json
{
  "@colbymchenry/codegraph": {
    "current": "1.6.3",
    "wanted": "1.6.4",
    "latest": "1.6.4",
    "dependent": "global",
    "location": "C:\\Users\\User\\AppData\\Roaming\\npm\\node_modules\\@colbymchenry\\codegraph"
  },
  "cline": {
    "current": "3.0.74",
    "wanted": "3.0.75",
    "latest": "3.0.75",
    "dependent": "global",
    "location": "C:\\Users\\User\\AppData\\Roaming\\npm\\node_modules\\cline"
  }
}
```

## 不得更新的包

- npm
- pnpm
- bun
- yarn
