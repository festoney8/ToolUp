# go

## 文档链接

- https://go.dev/ref/mod
- https://pkg.go.dev/cmd/go
- https://go.dev/doc/code
- https://go.dev/doc/toolchain
- https://go.dev/doc/go1.18
- https://pkg.go.dev/go/version

## 执行环境

所有命令在系统临时目录下新建的空目录中执行。

## 版本解析

`GOTOOLCHAIN` 版本比对，移植 go 标准库 `go/version` 的代码实现 valid 和 compare

- https://github.com/golang/go/tree/master/src/internal/gover
- https://github.com/golang/go/tree/master/src/go/version

semver 版本比对，用 https://www.npmjs.com/package/semver

## 版本检测

### 版本查看

使用临时环境变量 `GOTOOLCHAIN=local`：

```shell
go env GOVERSION
```

输出形如

```
go1.27.4
go1.16
go1.27rc1
go1.27beta2
go1.27.4-custom
go1.27.4-X:fieldtrack
```

非零退出或无法解析版本号时，视为无 go 环境。

### 版本比对

Go toolchain 版本使用 Go 自有排序规则；必须用标准库 `go/version` 校验版本号再比较大小，失败则视为无 go 环境。

## 环境限制

- 系统：全系统
- Go 版本：go1.18 及以上

## 包版本解析与比较

本节只用于列表命令和更新检测中的 module 版本，不属于包管理器自身版本检测。

module 版本是带 `v` 前缀的 SemVer，使用 semver 库解析后比较大小。

## 升级命令

- 用 latest 版本后缀
- 当前版本 >= 目标版本时不升级
- 根据用户设置是否允许自动下载目标 go 版本用于编译，决定使用临时环境变量 `GOTOOLCHAIN=auto` 还是 `GOTOOLCHAIN=local`

```shell
go install <MAIN_PKG_PATH>@latest
# 举例
go install github.com/go-delve/delve/cmd/dlv@latest
```

### 升级结果

可以使用 exitcode 判断是否成功，非零失败，零成功。

## 列表命令

扫描二进制目录中的模块信息，提取版本号。

#### 安装目录

`go env GOBIN` 目录；未设置时回退到 `$(go env GOPATH)/bin` 和 `$HOME/go/bin`。

只处理目录下的可执行文件，不处理子目录；Windows 上文件带 exe 后缀。

#### go >= v1.25.0

每个二进制文件从 JSON 输出提取信息：

```shell
go version -m -json <BINARY>
```

输出形如（已忽略无用字段）。Path 是 main package path，Main.Path 是 module path：

```json
{
  "GoVersion": "go1.27.4",
  "Path": "github.com/go-delve/delve/cmd/dlv",
  "Main": {
    "Path": "github.com/go-delve/delve",
    "Version": "v1.27.2",
    "Sum": "h1:dhcjFjiVoQI53uwsG7EqYiMhdvFuywsBZx4KDOK+sYE="
  }
}
```

- 非 go 程序输出 `could not read Go build info from ...: not a Go executable`，warn 跳过
- `Main` 为空或出现下面的 `(devel)` 时，warn 跳过

```json
{
  "GoVersion": "go1.27.4",
  "Path": "example.com/develtest",
  "Main": {
    "Path": "example.com/develtest",
    "Version": "(devel)"
  }
}
```

- `Main.Version` 用 `semver.IsValid` 判断，伪版本号也有效

#### go < v1.25.0

每个二进制文件从输出提取信息：

```shell
go version -m <BINARY>
```

输出形如。从 path 行提取 main package path，从 mod 行提取 module path 和 version：

```shell
$ go version -m dlv
dlv: go1.27.4
        path    github.com/go-delve/delve/cmd/dlv
        mod     github.com/go-delve/delve       v1.27.2 h1:dhcjFjiVoQI53uwsG7EqYiMhdvFuywsBZx4KDOK+sYE=
        dep     github.com/cilium/ebpf  v0.22.0 h1:v2ktp0roffpOj2MMf3idtCQZOsAoC4BJbAJN+ke2bY=
        dep     github.com/cosiner/argv v0.1.0  h1:BVDiEL32lwHukgJKP87btEPenzrrHUjajs/8zyaqcXg=
        dep     github.com/cpuguy83/go-md2man/v2        v2.0.6  h1:XJtiaUW6dEEqVuZiMTN1ldk455QWwEIsMIJlo5vtkx0=
```

```shell
$ go version -m gopls
gopls: go1.27.4
        path    golang.org/x/tools/gopls
        mod     golang.org/x/tools/gopls        v0.24.0 h1:nPO/LffYa4sP62Ueuema5PPnZPGaZjGl+vZGvbTek4g=
        dep     github.com/BurntSushi/toml      v1.6.0  h1:dRaEfpa2VI55EwlIW72hMRHdWouJeRF7TPYhI+AUQjk=
        dep     github.com/fatih/camelcase      v1.0.0  h1:hxNvNX/xYBp0ovncs8WyWZrOrpBNub/JfaMvbURyft8=
```

没有 mod 行或 mod 行为 `(devel)` 时跳过：

```shell
        mod     example.com/develtest    (devel)
```

正则捕获：

```
^\s*path\s+(?P<path>\S+)$

^\s*mod\s+(?P<module>\S+)\s+(?P<version>\S+)(?:\s+\S+)?\s*$
```

`version` 再用 `semver.IsValid` 判断和比较。

## 更新检测

安装升级用 main package path，检查更新用 module path：

```shell
go list -m -json <MODULE_PATH>@latest

# 比如
go list -m -json github.com/go-delve/delve@latest
```

输出形如，取版本号：

```json
{
  "Path": "github.com/go-delve/delve",
  "Version": "v1.27.2",
  "Query": "latest",
  "Time": "2026-09-09T15:48:17Z",
  "Dir": "/home/username/go/pkg/mod/github.com/go-delve/delve@v1.27.2",
  "GoMod": "/home/username/go/pkg/mod/cache/download/github.com/go-delve/delve/@v/v1.27.2.mod",
  "GoVersion": "1.25.0"
}
```

- 命令错误、stdout 为空或解析失败，视为未获取到新版
- 只关注 `Version` 和 `GoVersion`；字段缺失或解析失败时 warn 跳过
- `Version` 与列表中的 `Version` 按「包版本解析与比较」比较，不小于当前版本才处理
- `GoVersion` 补上 `go` 前缀后，用 `go/version` 与本地 Go 版本比较
- `GoVersion` 高于本地 Go 且用户使用 `GOTOOLCHAIN=local` 时，warn 跳过
