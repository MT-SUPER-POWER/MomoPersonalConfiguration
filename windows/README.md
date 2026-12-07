# Windows 配置

界面与终端键位见[快捷键速查表](../README.md#快捷键速查表)。将仓库存档合并到本机配置，保留现有的用户设置、档案和代码片段。

| 仓库文件 | Windows 生效位置 |
| --- | --- |
| `agy ide/settings.jsonc`、`agy ide/keyboards.jsonc` | `%APPDATA%\Antigravity IDE\User\settings.json`、`%APPDATA%\Antigravity IDE\User\keybindings.json` |
| `agy ide/snippets/` | `%APPDATA%\Antigravity IDE\User\snippets\` |
| `vscode/settings.jsonc`、`vscode/keyboards.jsonc` | `%APPDATA%\Code\User\settings.json`、`%APPDATA%\Code\User\keybindings.json` |
| `nvim/` | 编辑器扩展直接读取仓库里的 `nvim/init.lua`；独立 Neovim 可将目录内容复制到 `%LOCALAPPDATA%\nvim\` |
| `zed/settings.jsonc`、`zed/keymap.jsonc` | `%APPDATA%\Zed\settings.json`、`%APPDATA%\Zed\keymap.json` |
| `zed/tasks.jsonc`、`zed/git-graph.cjs` | `%APPDATA%\Zed\tasks.json`、`%APPDATA%\Zed\git-graph.cjs` |
| `zed/snippets/` | `%APPDATA%\Zed\snippets\` |
| `terminal/windows/init.ps1` | 由 PowerShell 7 的 `$PROFILE` 加载，见 [Windows 终端配置](../terminal/README.md#windows) |
| `typora/themes/` | `%APPDATA%\Typora\themes\` |

## 本机适配

- Antigravity IDE / VS Code 的 `vscode-neovim.neovimExecutablePaths.win32` 指向 `D:\Apps\Dev\nvim\bin\nvim.exe`，`vscode-neovim.neovimInitVimPaths.win32` 指向 `D:\Github\MomoPersonalConfiguration\nvim\init.lua`。换机时按实际路径修改。本机直接使用 Windows 的 Neovim，`vscode-neovim.useWSL` 设为 `false`。
- Antigravity IDE / VS Code 的 `terminal.integrated.defaultProfile.windows` 使用 PowerShell。历史建议、逐词补全和 Starship 的加载方式见 [Windows 终端配置](../terminal/README.md#windows)。
- Zed 的 Shader Language Server 按本机安装路径设置。 [着色器语言服务说明](../README.md#zed-着色器语言服务)
- Clash Verge Rev 的脚本通过订阅扩展导入。 [Clash 配置说明](../clash/README.md)
