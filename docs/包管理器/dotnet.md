# dotnet tool

## 文档链接

- https://learn.microsoft.com/en-us/dotnet/core/tools/global-tools
- https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-tool-list
- https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-tool-update
- https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-package-search
- https://learn.microsoft.com/en-us/dotnet/core/tools/global-json
- https://learn.microsoft.com/en-us/dotnet/core/porting/versioning-sdk-msbuild-vs
- https://learn.microsoft.com/en-us/nuget/concepts/package-versioning

## 执行环境

所有命令在系统临时目录下新建的空目录中执行。

所有命令使用下列临时环境变量：

- `DOTNET_NOLOGO=1` 关闭欢迎信息
- `DOTNET_CLI_UI_LANGUAGE=en` 固定 CLI 提示为英文
- `DOTNET_CLI_TELEMETRY_OPTOUT=1` 禁用数据收集
- `NO_COLOR=1` 关闭 ANSI 颜色，成功信息默认带绿色

确认存在 tool 子命令，只看 exit code，不解析输出。exit code 非零直接判定无 dotnet 环境。

```shell
dotnet tool -h
```

## 版本号解析

移植 https://github.com/NuGet/NuGet.Client/tree/dev/src/NuGet.Core/NuGet.Versioning 的 nuget version 版本号 valid 和 compare

## 版本检测

### 适配探测

```shell
dotnet package search -h
```

执行命令，不看输出结果，只看 exitcode，如果非零退出说明环境不支持，停止后续操作。

### 版本查看

```shell
dotnet --version
```

输出形如

```
10.0.404
```

或者

```
10.0.100-preview.6.25358.103
```

- 解析 stdout 第一行
- 非零退出或解析失败视为无 dotnet 环境
- 按照 nuget version 标准解析版本号

### 版本比对

与版本查看相同的截断和解析方式比较大小，不考虑复杂的 dotnet 版本机制。

## 环境限制

- 系统：全系统
- .NET SDK：8.0.200 及以上
- 所有包的版本号遵守 NuGet Versioning

## 升级命令

- 当前版本 >= 目标版本时禁止升级
- 不解析升级命令的输出
- `--version` 传确切的版本号

```shell
dotnet tool update --ignore-failed-sources -g <PACKAGE_ID> --version <VERSION>
```

### 升级结果

可以使用 exitcode 判断是否成功，非零失败，零成功。

## 列表命令

### SDK >= 9.0.100

```shell
dotnet tool list -g --format json
```

输出一行 ndjson，展开后形如

```json
{
  "version": 1,
  "data": [
    {
      "packageId": "csharpier",
      "version": "1.4.1",
      "commands": ["csharpier"]
    },
    {
      "packageId": "dotnet-aspnet-codegenerator",
      "version": "10.0.3",
      "commands": ["dotnet-aspnet-codegenerator"]
    },
    {
      "packageId": "dotnet-outdated-tool",
      "version": "4.9.0",
      "commands": ["dotnet-outdated"]
    },
    {
      "packageId": "nbgv",
      "version": "3.10.94",
      "commands": ["nbgv"]
    }
  ]
}
```

- 没有工具时输出 `{"version":1,"data":[]}`
- `packageId` 是 NuGet 包 ID，不区分大小写
- `version` 是 NuGet 规范化后的写法，和更新检测返回的写法一致

### SDK 8.0.200 - 8.x

```shell
dotnet tool list -g
```

输出形如

```
Package Id                             Version          Commands
-----------------------------------------------------------------------------------
csharpier                              1.4.1            csharpier
dotnet-aspnet-codegenerator            10.0.3           dotnet-aspnet-codegenerator
dotnet-ef                              11.0.0           dotnet-ef
nbgv                                   3.10.94          nbgv
```

全是短横的分隔行后面的内容是正文，只解析后面的内容，正则捕获

```
^(?P<package_id>\w+(?:[.-]\w+)*)\s+(?P<version>\S+)\s+(?P<commands>.+)$
```

## 更新检测

```shell
dotnet package search <PACKAGE_ID> --exact-match --format json
```

输出形如

```json
{
  "version": 2,
  "problems": [],
  "searchResult": [
    {
      "sourceName": "nuget.org",
      "packages": [
        {
          "id": "CSharpier",
          "version": "0.8.1"
        },
        {
          "id": "CSharpier",
          "version": "1.2.5"
        },
        {
          "id": "CSharpier",
          "version": "1.2.6"
        },
        {
          "id": "CSharpier",
          "version": "1.3.0"
        },
        {
          "id": "CSharpier",
          "version": "1.4.0"
        },
        {
          "id": "CSharpier",
          "version": "1.4.1"
        }
      ]
    }
  ]
}
```

包不存在时 `packages` 为空

```json
{
  "version": 2,
  "problems": [],
  "searchResult": [
    {
      "sourceName": "nuget.org",
      "packages": []
    }
  ]
}
```

源不可达时形如

```json
{
  "version": 2,
  "problems": [],
  "searchResult": [
    {
      "sourceName": "https://toolup-invalid.example.invalid/v3/index.json",
      "problems": [
        {
          "text": "Unable to load the service index for source https://toolup-invalid.example.invalid/v3/index.json.",
          "problemType": "Error"
        }
      ],
      "packages": []
    }
  ]
}
```

解析方法：

- 顶层 problems 或者单个源的 problems 非空时，打日志
- `searchResult` 是数组，用户配置了几个源就有几项。合并这几项中的packages列表，按包名+版本号去重，得到每个包的全部版本。
- packages 中 version 用 nuget version 解析后比大小
- 版本号字段要兼容 `version` / `latestVersion` 两个 key 名
