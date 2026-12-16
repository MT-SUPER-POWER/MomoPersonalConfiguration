# Windows 配置

界面与终端键位见[快捷键速查表](../README.md#快捷键速查表)。将仓库存档合并到本机配置，保留现有的用户设置、档案和代码片段。

| 仓库文件 | Windows 生效位置 |
| --- | --- |
| `agy ide/windows/settings.jsonc`、`agy ide/windows/keyboards.jsonc` | `%APPDATA%\Antigravity IDE\User\settings.json`、`%APPDATA%\Antigravity IDE\User\keybindings.json` |
| `agy ide/snippets/` | `%APPDATA%\Antigravity IDE\User\snippets\` |
| `vscode/windows/settings.jsonc`、`vscode/windows/keyboards.jsonc` | `%APPDATA%\Code\User\settings.json`、`%APPDATA%\Code\User\keybindings.json` |
| `vscode/snippets/` | `%APPDATA%\Code\User\snippets\` |
| `agy ide/windows/profiles.json`、`vscode/windows/profiles.json` | 通过 [同步脚本](../profiles/README.md) 恢复，不能直接替换编辑器的 storage.json |
| `nvim/` | 编辑器扩展直接读取仓库里的 `nvim/init.lua`；独立 Neovim 可将目录内容复制到 `%LOCALAPPDATA%\nvim\` |
| `zed/windows/settings.jsonc`、`zed/windows/keymap.jsonc` | `%APPDATA%\Zed\settings.json`、`%APPDATA%\Zed\keymap.json` |
| `zed/windows/tasks.jsonc`、`zed/git-graph.cjs` | `%APPDATA%\Zed\tasks.json`、`%APPDATA%\Zed\git-graph.cjs` |
| `zed/source-definition.cjs` | `%APPDATA%\Zed\source-definition.cjs`，与 `tasks.json` 一起用于 [JS / TS 源码跳转](../README.md#符号跳转antigravity-ide--vs-code--zed) |
| `zed/snippets/` | `%APPDATA%\Zed\snippets\` |
| `terminal/windows/init.ps1` | 由 PowerShell 7 的 `$PROFILE` 加载，见 [Windows 终端配置](../terminal/README.md#windows) |
| `typora/themes/` | `%APPDATA%\Typora\themes\` |

## 本机适配

在仓库根目录按需运行 `bun --no-env-file sync.ts vscode --apply` 或 `bun --no-env-file sync.ts agy --apply`。两边各用自己的 [Profile 清单](../profiles/README.md)。agy 指定了 SynthWave84，VS Code 保留本机未指定主题的状态。AI 快捷键分别使用各自的命令。

Gruntfuggly 的 Todo Tree 0.0.226 无法自动找到 VS Code 1.151 自带的 `ripgrep-universal`。本机的 `todo-tree.ripgrep.ripgrep` 使用 `C:/ProgramData/chocolatey/bin/rg.exe`，所有 Profile 共用。换机后用 `(Get-Command rg.exe).Source` 查找实际路径，改好后执行 `Developer: Restart Extension Host`，再打开 TODOs 面板验证。避免使用带 VS Code 版本号的路径。

- Antigravity IDE / VS Code 的 `vscode-neovim.neovimExecutablePaths.win32` 指向 `D:\Apps\Dev\nvim\bin\nvim.exe`，`vscode-neovim.neovimInitVimPaths.win32` 指向 `D:\Github\MomoPersonalConfiguration\nvim\init.lua`。换机时按实际路径修改。本机直接使用 Windows 的 Neovim，`vscode-neovim.useWSL` 设为 `false`。
- Antigravity IDE / VS Code 的 `terminal.integrated.defaultProfile.windows` 使用 PowerShell。历史建议、逐词补全和 Starship 的加载方式见 [Windows 终端配置](../terminal/README.md#windows)。
- 从非交互进程启动 VS Code 时，集成终端可能继承 `TERM=dumb`。Windows 的 PowerShell 入口会在初始化 Starship 前将这类终端的 `TERM` 设为 `xterm-256color`。已有终端保留原环境，新建终端即可加载修复。
- Zed 的 Shader Language Server 按本机安装路径设置。 [着色器语言服务说明](../README.md#zed-着色器语言服务)
- Clash Verge Rev 的脚本通过订阅扩展导入。 [Clash 配置说明](../clash/README.md)
