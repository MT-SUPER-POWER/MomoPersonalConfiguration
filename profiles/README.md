# Antigravity IDE 和 VS Code 的 Profile 迁移

每个编辑器在自己的系统目录内保存 `profiles.json`，记录默认档案的扩展清单与界面布局，以及自建档案的名称、图标、扩展、独立布局和共享设置。导出与恢复自动选择当前系统。在编辑器命令面板运行 `Profiles: Switch Profile...` 可以手动切换。

| 编辑器 | Windows | macOS |
| --- | --- | --- |
| VS Code | [Windows 清单](../vscode/windows/profiles.json) | [Mac 清单](../vscode/macos/profiles.json) |
| Antigravity IDE | [Windows 清单](../agy%20ide/windows/profiles.json) | [Mac 清单](../agy%20ide/macos/profiles.json) |

Windows 的 VS Code 有 21 个自建档案，Antigravity IDE 有 9 个。macOS 以各自的 Windows 清单为初始版本，去掉了 Remote WSL。首次在已有配置的 Mac 上使用时，建议先导出本机清单。之后两端互不覆盖。

## 一条命令恢复

在仓库根目录运行对应的命令，只选一个目标也可以。命令同时同步该编辑器的设置、快捷键、片段、Profile 和扩展。移除 `--apply` 预览。离线时可以加 `--skip-extensions`，联网后重跑补装。

```sh
bun --no-env-file sync.ts vscode --apply
bun --no-env-file sync.ts agy --apply
```

先退出对应编辑器。旧配置备份在 `~/.config-backups/`，共享设置中同名顶层键使用仓库值，保留目标机独有的键。合并已有文件时 JSON 注释可能丢失。已有同名 Profile 和已关联的项目优先。附带私有项目表时，在恢复前调整下文所述的项目路径。

## 只恢复 Profile

1. 安装 Bun 和要用的编辑器。确认终端能运行 `antigravity-ide --version` 或 `code --version`。按仓库的 Windows 或 macOS 说明先同步默认设置、键位和片段。
2. 退出对应编辑器，在解压后的目录或仓库的 `profiles/` 下打开终端。项目关联表在 `local/windows/` 或 `local/macos/` 下面的 `agy.json` 和 `vscode.json`。跨系统沿用项目关联时，先复制到目标系统目录，再把旧路径前缀替换成新路径，例如把 `d:/Github/` 换成 `~/Projects/`。`~/` 随当前用户变化，`null` 表示默认档案。
3. 只运行需要的编辑器对应的命令。先预览，再加 `--apply` 恢复。

```sh
bun --no-env-file profiles.ts restore agy
bun --no-env-file profiles.ts restore agy --apply

bun --no-env-file profiles.ts restore vscode
bun --no-env-file profiles.ts restore vscode --apply
```

脚本在编辑器的 `User/globalStorage/storage.json` 旁备份原文件，再添加缺失的档案和关联；若目标档案存在 `layout`（或继承自 `defaults.layout`），还会将界面布局白名单键写入对应档案的 `state.vscdb`，并在修改前把原库备份到 `~/.config-backups/momo-profiles-<时间>/`。为防止运行中的编辑器内存覆盖 `storage.json` 和 `state.vscdb`，`--apply` 写入前会检查目标编辑器是否仍在运行，请先彻底退出对应编辑器。已有同名档案保留自己的设置和继承关系，已有项目关联优先。脚本会为默认和自建档案补装缺失扩展，不卸载、不覆盖已安装的版本。扩展市场不可用时可重跑。

## 更新备份

在旧电脑的 `profiles/` 下运行以下命令。导出只更新相应编辑器的清单和本地项目关联表。默认设置、键位、代码片段按 [Windows](../windows/README.md) 或 [macOS](../macos/README.md) 的对应关系单独存档，检查敏感信息后再提交。

```sh
bun --no-env-file profiles.ts export agy
bun --no-env-file profiles.ts export vscode
```

换机时带上仓库和 Git 忽略的 `profiles/local/` 目录，或使用包含两者的私人迁移包。只克隆仓库也能恢复档案和市场扩展。自制扩展需另存为 `local/<发布者>.<扩展名>.vsix`，例如 `local/local.markdown-theme-background.vsix`，导出命令不会重新打包它。

## 恢复范围

- `share` 中的资源沿用默认档案。独立设置只导出脚本允许的主题和界面偏好。默认配置沿用仓库原有存档。
- **界面布局（`layout`）**：仅导出并恢复 `state.vscdb` 中的纯界面布局白名单键，包括左右侧栏与底栏视图归属（`views.customizations`，含 `Outline` 等自定义辅助栏容器及其 `.state.hidden`）、各栏图标顺序与固定状态（`workbench.activity.pinnedViewlets2`、`workbench.auxiliarybar.pinnedPanels`、`workbench.auxiliaryactivity.pinnedViewlets2`、`workbench.panel.pinnedPanels`）、Explorer/SCM/Debug 子视图显隐、状态栏隐藏项，以及侧栏/辅助栏/底栏默认尺寸与对齐。自建档案未单独定义 `layout` 时自动继承 `defaults.layout`。
- 扩展按 ID 从对应编辑器的市场安装，原先固定版本的扩展带 `@版本`。`disabled` 中的扩展跳过安装，已安装或内置扩展的禁用状态需在目标机确认。
- 不复制账号、密码、数据库连接、模型配置、工作区信任、缓存或扩展运行数据。仅迁移本地文件夹与工作区的关联。
- 已在 Windows 的两个编辑器上验证档案注册和本地 VSIX 安装；界面布局读写与沙盒端到端同步已通过自动化测试验证，VS Code 实机多档案布局效果待退出后实机启动确认。
