# cargo

## 文档链接

- https://doc.rust-lang.org/cargo/commands/cargo-install.html
- https://doc.rust-lang.org/cargo/commands/cargo-version.html

## 执行环境

所有命令在系统临时目录下新建的空目录中执行。

所有命令使用下列临时环境变量：

- `CARGO_TERM_COLOR=never` 不使用彩色终端
- `CARGO_TERM_PROGRESS_WHEN=never` 无进度条
- `CARGO_TERM_UNICODE=false` 纯 ASCII 绘制

## 环境检测

### 版本查看

```shell
cargo --version
```

输出形如

```
cargo 1.100.1 (3acc79c0c 2026-11-05)
cargo 1.86.0-beta.1 (abcdef123 2026-01-15)
cargo 1.101.0-nightly (abcdef123 2026-12-01)
cargo 1.85.0 (d73d2caf9 2024-12-31) (MyCustomBuild 1.85.0-3)
```

解析版本：

- find version 寻找 semver
- 非零退出或无法解析版本号时，视为无 cargo 环境
- rustc 版本默认和 cargo 一致

### cargo-binstall 支持

```shell
cargo binstall -h
```

不解析输出。非零退出说明不支持，正常退出说明支持 cargo-binstall

### cargo 版本比对

cargo 版本按 semver 先 valid 再比较大小

### 环境限制

- 系统支持：全系统
- cargo 版本：1.41 及以上

## 升级命令

### 普通升级命令

- 升级过程需要编译，可能很慢
- 应明确指定版本号
- 目标版本 <= 已安装版本相同时不执行升级
- cargo 1.51–1.99 添加 `--locked` 参数，其余 cargo 版本不加

```shell
cargo install [--locked] <CRATE> --version <VERSION>
```

### 快速升级命令

- 仅在支持 cargo-binstall 时可用
- 仅在用户在设置里启用相应开关时使用

```shell
cargo binstall <CRATE> --version <VERSION>
```

### 升级结果

可以使用 exitcode 判断是否成功，非零失败，零成功。

## 列表命令

```shell
cargo install --list
```

输出在 stdout，形如

```shell
cargo-binstall v1.27.0:
    cargo-binstall
starship v1.27.0:
    starship
tokei v15.0.0:
    tokei
my-local-tool v0.1.0 (/Users/name/projects/my-local-tool):
    tool-a
    tool-b
    tool-c
my-git-tool v0.2.0 (https://github.com/user/repo#a1b2c3d4):
    my-git-tool
```

解析格式 `<name> v<version>[ (<source>)]:`：crates 来源不显示 source，其他来源显示 source。

正则捕获 packageName + SemVer，只会匹配 crates 来源的包

```
^(?<name>[a-zA-Z][a-zA-Z0-9_-]{0,63})\sv(?<version>(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-(?:(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+(?:[0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?):$
```

## 更新检测

- 使用 crates.io API 检测各个包的最新版本
- 版本选择，显式作为更新时 `--version <VERSION>` 传入版本
  - 没有 yanked
  - rust_version 满足本地要求；可能为 null 或不存在，允许 1~3 段版本号
  - 解析 SemVer，排除 pre-release
  - 取最高的满足要求版本
  - 最高稳定版比本地版本低时，不更新

# crates.io sparse index API

- API 文档：https://apis.io/apis/crates-io/crates-io-index-api/
- `GET https://index.crates.io/{路径}`，包名转小写后按长度计算路径
  - 长度 1：`1/{name}`
  - 长度 2：`2/{name}`
  - 长度 3：`3/{首字符}/{name}`
  - 其他：`{前两个字符}/{第 3、4 个字符}/{name}`，比如 `ra/nd/rand`
- 包不存在时 HTTP 404

API 返回 JSON Lines，每行展开后形如。不重要的字段已移除

```json
{
  "name": "starship",
  "vers": "0.1.0-beta.0",
  "yanked": false,
  "pubtime": "2019-05-23T20:35:59Z"
}
```

或者

```json
{
  "name": "starship",
  "vers": "1.27.0",
  "yanked": false,
  "rust_version": "1.95",
  "pubtime": "2026-10-17T09:29:45Z"
}
```

字段解读：

- vers：semver 版本号
- yanked：是否撤回发布
- rust_version：最低 rustc 版本，允许 1~3 段版本号
