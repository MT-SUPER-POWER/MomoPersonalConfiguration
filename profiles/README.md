# Antigravity IDE 和 VS Code 的 Profile 迁移

`agy.json` 和 `vscode.json` 各自保存默认档案的扩展清单，以及自建档案的名称、图标、扩展和共享设置。在命令面板运行 `Profiles: Switch Profile...` 可以手动切换。

VS Code 有 21 个自建档案，Antigravity IDE 有 9 个。两份清单分别从本机导出。同名档案也独立维护，VS Code 中的 `Go (agy)` 和 `Flutter (agy)` 是此前迁入的本地档案。

## 一条命令恢复

在仓库根目录运行对应的命令，只选一个目标也可以。命令同时同步该编辑器的设置、快捷键、片段、Profile 和扩展。移除 `--apply` 预览。离线时可以加 `--skip-extensions`，联网后重跑补装。

```sh
bun --no-env-file sync.ts vscode --apply
bun --no-env-file sync.ts agy --apply
```

先退出对应编辑器。旧配置备份在 `~/.config-backups/`，共享设置中同名顶层键使用仓库值，保留目标机独有的键。合并已有文件时 JSON 注释可能丢失。已有同名 Profile 和已关联的项目优先。附带私有项目表时，在恢复前调整下文所述的项目路径。

## 只恢复 Profile

1. 安装 Bun 和要用的编辑器。确认终端能运行 `antigravity-ide --version` 或 `code --version`。按仓库的 Windows 或 macOS 说明先同步默认设置、键位和片段。
2. 退出对应编辑器，在解压后的目录或仓库的 `profiles/` 下打开终端。项目目录有变动时，先在 `local/agy.json` 和 `local/vscode.json` 中替换旧路径前缀。例如把 `d:/Github/` 换成 `e:/Projects/` 或 `~/Projects/`。`~/` 随当前用户变化，`null` 表示默认档案。
3. 只运行需要的编辑器对应的命令。先预览，再加 `--apply` 恢复。

```sh
bun --no-env-file profiles.ts restore agy
bun --no-env-file profiles.ts restore agy --apply

bun --no-env-file profiles.ts restore vscode
bun --no-env-file profiles.ts restore vscode --apply
```

脚本在编辑器的 `User/globalStorage/storage.json` 旁备份原文件，再添加缺失的档案和关联。已有同名档案保留自己的设置和继承关系，已有项目关联优先。脚本会为默认和自建档案补装缺失扩展，不卸载、不覆盖已安装的版本。扩展市场不可用时可重跑。

## 更新备份

在旧电脑的 `profiles/` 下运行以下命令。导出只更新相应编辑器的清单和本地项目关联表。默认设置、键位、代码片段按 [Windows](../windows/README.md) 或 [macOS](../macos/README.md) 的对应关系单独存档，检查敏感信息后再提交。

```sh
bun --no-env-file profiles.ts export agy
bun --no-env-file profiles.ts export vscode
```

换机时将整个 `profiles/` 文件夹私下打包带走。只克隆仓库也能恢复档案和市场扩展。项目路径和本地扩展存放在 Git 忽略的 `local/` 下。自制扩展需另存为 `local/<发布者>.<扩展名>.vsix`，例如 `local/local.markdown-theme-background.vsix`，导出命令不会重新打包它。

## 恢复范围

- `share` 中的资源沿用默认档案。独立设置只导出脚本允许的主题和界面偏好。默认配置沿用仓库原有存档。
- 扩展按 ID 从对应编辑器的市场安装，原先固定版本的扩展带 `@版本`。`disabled` 中的扩展跳过安装，已安装或内置扩展的禁用状态需在目标机确认。
- 不复制账号、密码、数据库连接、模型配置、工作区信任、缓存或扩展运行数据。仅迁移本地文件夹与工作区的关联。
- 已在 Windows 的两个编辑器上验证档案注册和本地 VSIX 安装。macOS 未实机验证。
