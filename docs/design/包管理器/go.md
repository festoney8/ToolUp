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

## 环境检测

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

### 版本解析

`GOTOOLCHAIN` 版本比对，分析 go 标准库 `go/version` 的代码实现 valid 和 compare

- https://github.com/golang/go/tree/master/src/internal/gover
- https://github.com/golang/go/tree/master/src/go/version

### 环境限制

- 系统：全系统
- go 版本：go1.18 及以上

## 升级命令

- 用 latest 版本后缀
- 当前版本 >= 目标版本时不升级
- 如果原 bin 文件有 tags 字段，升级时也要指定
- 根据用户设置是否允许自动下载目标 go 版本用于编译，决定使用临时环境变量 `GOTOOLCHAIN=auto` 还是 `GOTOOLCHAIN=local`

```shell
go install [-tags=tag1,tag2] <MAIN_PKG_PATH>@latest
# 举例
go install github.com/go-delve/delve/cmd/dlv@latest
go install -tags=postgres github.com/golang-migrate/migrate/v4/cmd/migrate@latest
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

输出形如（已忽略无用字段）。

Path 是 main package path，Main.Path 是 module path，在 Settings 中寻找 key 是 `-tags` 的项。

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

或者

```json
{
  "GoVersion": "go1.27.5",
  "Path": "github.com/golang-migrate/migrate/v4/cmd/migrate",
  "Main": {
    "Path": "github.com/golang-migrate/migrate/v4",
    "Version": "v4.20.1",
    "Sum": "h1:2N/ToVTKrKl58ynBpgeVJ4In7VcLCjWTZtm4eP1LxhU="
  },
  "Deps": [
    {
      "Path": "github.com/lib/pq",
      "Version": "v1.10.9",
      "Sum": "h1:YXG7RB+JIjhP29X+OtkiDnYaXQwpS4JEWq7dtCCRUEw="
    }
  ],
  "Settings": [
    {
      "Key": "-buildmode",
      "Value": "exe"
    },
    {
      "Key": "-compiler",
      "Value": "gc"
    },
    {
      "Key": "-tags",
      "Value": "postgres"
    },
    {
      "Key": "DefaultGODEBUG",
      "Value": "cryptocustomrand=1,httpservecontentmaxranges=1,tlssecpmlkem=0,tracebacklabels=0,urlstrictcolons=0,x509sslcertoverrideplatform=0"
    },
    {
      "Key": "CGO_ENABLED",
      "Value": "1"
    },
    {
      "Key": "CGO_CFLAGS"
    },
    {
      "Key": "CGO_CPPFLAGS"
    },
    {
      "Key": "CGO_CXXFLAGS"
    },
    {
      "Key": "CGO_LDFLAGS"
    },
    {
      "Key": "GOARCH",
      "Value": "amd64"
    },
    {
      "Key": "GOOS",
      "Value": "linux"
    },
    {
      "Key": "GOAMD64",
      "Value": "v1"
    }
  ]
}
```

- 非 go 程序输出 `could not read go build info from ...: not a go executable`，warn 跳过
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

输出形如：

- 从 path 行提取 main package path
- 从 mod 行提取 module path 和 version
- 从 build 行提取构建参数 `-tags`，只有部分工具使用这一参数

```shell
$ go version -m dlv
dlv: go1.27.4
        path    github.com/go-delve/delve/cmd/dlv
        mod     github.com/go-delve/delve       v1.27.2 h1:dhcjFjiVoQI53uwsG7EqYiMhdvFuywsBZx4KDOK+sYE=
        dep     github.com/cilium/ebpf  v0.22.0 h1:v2ktp0roffpOj2MMf3idtCQZOsAoC4BJbAJN+ke2bY=
        dep     github.com/cosiner/argv v0.1.0  h1:BVDiEL32lwHukgJKP87btEPenzrrHUjajs/8zyaqcXg=
        dep     github.com/cpuguy83/go-md2man/v2        v2.0.6  h1:XJtiaUW6dEEqVuZiMTN1ldk455QWwEIsMIJlo5vtkx0=
        build   -buildmode=exe
        build   -compiler=gc
        build   DefaultGODEBUG=cryptocustomrand=1,httpservecontentmaxranges=1,tlssecpmlkem=0,tracebacklabels=0,urlstrictcolons=0,x509sslcertoverrideplatform=0
        build   CGO_ENABLED=1
        build   CGO_CFLAGS=
        build   CGO_CPPFLAGS=
        build   CGO_CXXFLAGS=
        build   CGO_LDFLAGS=
        build   GOARCH=amd64
        build   GOOS=linux
        build   GOAMD64=v1
```

```shell
$ go version -m gopls
gopls: go1.27.4
        path    golang.org/x/tools/gopls
        mod     golang.org/x/tools/gopls        v0.24.0 h1:nPO/LffYa4sP62Ueuema5PPnZPGaZjGl+vZGvbTek4g=
        dep     github.com/BurntSushi/toml      v1.6.0  h1:dRaEfpa2VI55EwlIW72hMRHdWouJeRF7TPYhI+AUQjk=
        dep     github.com/fatih/camelcase      v1.0.0  h1:hxNvNX/xYBp0ovncs8WyWZrOrpBNub/JfaMvbURyft8=
```

```shell
$ go version -m migrate
migrate: go1.27.5
        path    github.com/golang-migrate/migrate/v4/cmd/migrate
        mod     github.com/golang-migrate/migrate/v4    v4.20.1 h1:2N/ToVTKrKl58ynBpgeVJ4In7VcLCjWTZtm4eP1LxhU=
        dep     github.com/lib/pq       v1.10.9 h1:YXG7RB+JIjhP29X+OtkiDnYaXQwpS4JEWq7dtCCRUEw=
        build   -buildmode=exe
        build   -compiler=gc
        build   -tags=postgres
        build   DefaultGODEBUG=cryptocustomrand=1,httpservecontentmaxranges=1,tlssecpmlkem=0,tracebacklabels=0,urlstrictcolons=0,x509sslcertoverrideplatform=0
        build   CGO_ENABLED=1
        build   CGO_CFLAGS=
        build   CGO_CPPFLAGS=
        build   CGO_CXXFLAGS=
        build   CGO_LDFLAGS=
        build   GOARCH=amd64
        build   GOOS=linux
        build   GOAMD64=v1
```

没有 mod 行或 mod 行为 `(devel)` 时跳过：

```shell
        mod     example.com/develtest    (devel)
```

正则捕获：

```
^\s*path\s+(?<path>\S+)$

^\s*mod\s+(?<module>\S+)\s+(?<version>\S+)(?:\s+\S+)?\s*$

^\s*build\s+(?<tag>-tags=\S+)\s*$
```

`version` 再用 `semver.IsValid` 判断和比较，tag 可能无捕获结果。

## 更新检测

安装升级用 main package path，检查更新用 module path：

```shell
go list -m -json <MODULE_PATH>@latest

# 比如
go list -m -json github.com/go-delve/delve@latest
go list -m -json github.com/golang-migrate/migrate/v4@latest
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
- `GoVersion` 补上 `go` 前缀后，用 `go/version` 与本地 go 版本比较
- `GoVersion` 高于本地 go 且用户使用 `GOTOOLCHAIN=local` 时，warn 跳过
