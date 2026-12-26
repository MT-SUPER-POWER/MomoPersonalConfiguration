# macOS 配置

界面与终端键位见[快捷键速查表](../README.md#快捷键速查表)。本机采用复制方式同步。修改仓库后需要重新合并到下表中的配置，不会自动双向更新。覆盖前应备份现有文件，保留本机独有设置、其他主题和片段。

| 仓库文件 | macOS 生效位置 |
| --- | --- |
| `agy ide/macos/settings.jsonc` | `~/Library/Application Support/Antigravity IDE/User/settings.json` |
| `agy ide/macos/keyboards.jsonc` | `~/Library/Application Support/Antigravity IDE/User/keybindings.json` |
| `agy ide/snippets/` | `~/Library/Application Support/Antigravity IDE/User/snippets/` |
| `vscode/macos/settings.jsonc`、`vscode/macos/keyboards.jsonc` | `~/Library/Application Support/Code/User/settings.json`、`~/Library/Application Support/Code/User/keybindings.json`（安装 VS Code 时） |
| `vscode/snippets/` | `~/Library/Application Support/Code/User/snippets/` |
| `agy ide/macos/profiles.json`、`vscode/macos/profiles.json` | 通过 [同步脚本](../profiles/README.md) 恢复，不能直接替换编辑器的 storage.json |
| `nvim/` | `~/.config/nvim/` |
| `zed/macos/settings.jsonc`、`zed/macos/keymap.jsonc` | `~/.config/zed/settings.json`、`~/.config/zed/keymap.json` |
| `zed/macos/tasks.jsonc`、`zed/git-graph.cjs` | `~/.config/zed/tasks.json`、`~/.config/zed/git-graph.cjs`，用法见[根目录 Git Graph 说明](../README.md#4-git-graph-右键菜单) |
| `zed/source-definition.cjs` | `~/.config/zed/source-definition.cjs`，与 `tasks.json` 一起用于 [JS / TS 源码跳转](../README.md#符号跳转antigravity-ide--vs-code--zed) |
| `zed/snippets/` | `~/.config/zed/snippets/` |
| `terminal/starship/starship.toml` | `~/.config/starship.toml` |
| `typora/themes/` | `~/Library/Application Support/abnerworks.Typora/themes/` |
| `clash/macos/script.js` | `~/Library/Application Support/io.github.clash-verge-rev.clash-verge-rev/profiles/Script.js` |
| `clash/macos/merge.yaml` | `~/Library/Application Support/io.github.clash-verge-rev.clash-verge-rev/profiles/Merge.yaml` |

## 本机适配

从仓库根目录运行 `bun --no-env-file sync.ts vscode agy zed` 预览，确认后加 `--apply`。macOS 的 IDE 设置基于之前的跨平台存档和 Command 键位，Profile 初始清单来自各编辑器的 Windows 快照，已排除 Remote WSL。若本机已有定制档案，先[导出 macOS 档案](../profiles/README.md#更新备份)，避免补装不需要的扩展。

- Antigravity IDE 与 Antigravity 是两个应用；这里配置前者。macOS 直接使用本机 Neovim。
- 根目录 `sync.ts` 从 PATH 解析 `nvim`，并将 `vscode-neovim.neovimInitVimPaths.darwin` 指向仓库中的 `nvim/init.lua`。手动同步时也要设置 `vscode-neovim.neovimExecutablePaths.darwin`，例如 `/opt/homebrew/bin/nvim`。
- Antigravity IDE / VS Code 的 `terminal.integrated.defaultProfile.osx` 使用 `zsh`。
- Zed 的 Vue TypeScript 插件位置改为 `/Users/momo/Library/Application Support/Zed/extensions/work/vue`，依赖已安装的 Vue 扩展；移除从 Windows 带来的 `agent.sandbox_permissions`，不迁移旧机器的免沙箱权限和项目授权。
- 本机已通过 `brew install --cask font-jetbrains-mono-nerd-font` 安装 JetBrainsMono Nerd Font（含 Mono 等变体）；保留原有 JetBrains Mono 与 MesloLGS NF 回退。IDE 和 Zed 配置已引用此 Nerd 字体。独立终端需在字体设置中选择 `JetBrainsMono Nerd Font Mono`。
- IDE 默认配置适用于共享默认设置的档案；拥有独立设置的档案仍保留其独立配置。
- Inlay Hints（内联提示）：Antigravity IDE / VS Code 配置 `editor.inlayHints.enabled: "offUnlessPressed"`（macOS 上 VS Code 原生对应长按 `Control + Option`）；Zed 统一配置 `inlay_hints.toggle_on_modifiers_press` 为 `platform + alt`，在 Windows 上对应长按 `Ctrl + Alt`，在 macOS 上自动配对为长按 `Cmd + Option`。

## 终端

Starship 主题、zsh 快捷键和 iTerm2 导入文件统一放在 `terminal/`，加载方式见 [macOS 终端配置](../terminal/README.md#macos)。

## 生效与恢复

本次同步的备份位于 `~/.config-backups/momo-<时间>/`，其中 `manifest.json` 记录目标文件与备份对应关系。恢复已有文件时先关闭对应软件，再复制备份回目标路径；没有备份的条目是新建文件，按清单逐个移除即可。Neovim 目录整体备份，避免旧插件声明混入新配置。

IDE 可执行 Reload Window，Zed 可重新打开窗口，Typora 在主题菜单中选择 Claude Like 或 Claude Like Dark。文件同步与语法检查不代表所有 GUI 快捷键、主题及扩展行为均已实际验证。
