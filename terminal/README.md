# 终端配置

macOS 使用 zsh 和 iTerm2，Windows 使用 PowerShell 7 和 PSReadLine。逐词补全、删除和光标移动见[根目录快捷键表](../README.md#终端命令行与历史建议)。

两端共用 [`starship/starship.toml`](starship/starship.toml)。主题原样归档自 `C:\Users\shuhe\.config\starship.toml`，使用两行布局和 `MT` 输入提示符。图标需要[终端图标字体](../assets/README.md#终端图标字体)。Codex Desktop 内置终端的字体设置见 [Harness 配置中心](../harness/README.md#codex-desktop)。

## macOS

### Starship 与 zsh

将 [`starship/starship.toml`](starship/starship.toml) 复制到 `~/.config/starship.toml`。已有主题时，先备份再覆盖。

安装 Starship 后，在 `~/.zshrc` 中停用 Powerlevel10k instant prompt、`ZSH_THEME` 中的 Powerlevel10k 主题和 `.p10k.zsh` 的加载，保留现有的 Oh My Zsh 插件及其他设置。在 `~/.zshrc` 加入以下三行（`STARSHIP_LOG="error"` 用于隐藏命令超时等 `[WARN]` 提示）。

```zsh
export STARSHIP_CONFIG="$HOME/.config/starship.toml"
export STARSHIP_LOG="error"
eval "$(/opt/homebrew/bin/starship init zsh)"
```

打开新的终端会话生效。Powerlevel10k 文件可保留用于恢复。

### iTerm2 命令行快捷键

启用 Oh My Zsh 的 `zsh-autosuggestions` 插件，并在 `~/.zshrc` 末尾（插件及 fzf 加载之后）加入以下一行。仓库位于其他目录时，按实际路径调整。

```zsh
source "$HOME/Documents/Github/MomoPersonalConfiguration/terminal/macos/zsh-keybindings.zsh"
```

`Tab` 使用 zsh 的文件、路径和命令参数补全。加载 fzf 后，可在路径末尾输入 `**` 再按 `Tab` 打开模糊搜索。整条灰字建议用行尾的 `→` 接收。 [fzf Shell 集成](https://github.com/junegunn/fzf#fuzzy-completion-for-bash-and-zsh)

在 iTerm2 的 **Settings → Keys → Key Bindings → Presets → Import** 导入 [`iterm2-keybindings.itermkeymap`](macos/iterm2-keybindings.itermkeymap)。如果已有自定义按键，可在 **Settings → Profiles → 使用中的 Profile → Keys → Key Bindings** 按下表逐项合并。Profile 里的同键绑定优先于全局设置。 [iTerm2 全局按键设置](https://iterm2.com/documentation-preferences-keys.html)

| iTerm2 快捷键 | 动作 | 输入值 |
| --- | --- | --- |
| `Option+←` | Send Hex Code | `0x1b 0x5b 0x31 0x3b 0x33 0x44` |
| `Option+→` | Send Hex Code | `0x1b 0x5b 0x31 0x3b 0x33 0x43` |
| `Option+Backspace`（Mac 键盘上的 `⌫`） | Send Hex Code | `0x1b 0x7f` |
| `Cmd+←` | Send Hex Code | `0x1b 0x5b 0x31 0x3b 0x39 0x44` |
| `Cmd+→` | Send Hex Code | `0x1b 0x5b 0x31 0x3b 0x39 0x43` |

重新打开终端标签页即可使用。已经导入过键位时，移动仓库文件后无需重新导入。

## Windows

### PowerShell 加载

安装 Starship 后，编辑 PowerShell 7 的 `$PROFILE`（本机为 `C:\Users\shuhe\Documents\PowerShell\Microsoft.PowerShell_profile.ps1`）。将原有的 Starship 初始化语句替换为以下一行，按实际检出路径调整。

```powershell
. 'D:\Github\MomoPersonalConfiguration\terminal\windows\init.ps1'
```

[`windows/init.ps1`](windows/init.ps1) 从仓库加载 Starship 主题（同时设置 `STARSHIP_LOG=error` 隐藏 `[WARN]` 提示），并配置已加载的 PSReadLine 2.2 或更新版本。把这一行放在 Profile 现有的 PSReadLine 设置之后，zoxide、别名等仍由原 Profile 管理。打开新的 PowerShell 会话生效。 [PSReadLine 历史建议](https://learn.microsoft.com/en-us/powershell/scripting/learn/shell/using-predictors)

只想加载快捷键时，可以点加载 [`windows/psreadline.ps1`](windows/psreadline.ps1)。如果沿用本机 Starship 初始化方式，可将仓库的主题复制到 `$HOME\.config\starship.toml`，覆盖前先备份，并确认 `$env:STARSHIP_CONFIG` 未指向其他文件。

### Windows Terminal 按键

Windows Terminal 默认用 `Alt+→` 切换分屏焦点。把以下条目合并到 Windows Terminal `settings.json` 的 `keybindings` 数组，就可以将这个组合键交给 PowerShell。已有同键条目时更新原条目。 [Windows Terminal 分屏按键](https://learn.microsoft.com/en-us/windows/terminal/panes) · [解除 Windows Terminal 按键绑定](https://learn.microsoft.com/en-us/windows/terminal/customize-settings/actions#unbinding-keys)

```json
{ "keys": "alt+right", "id": null }
```
