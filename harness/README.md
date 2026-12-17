# Harness 配置中心

这里按应用保存 AI 桌面工具的个人设置。每个工具使用独立子目录，共用字体放在 [assets](../assets/README.md#终端图标字体)。换机时先安装字体，再按应用恢复配置。仓库根目录的 `sync.ts` 目前只同步编辑器。

## Codex Desktop

当前保存的是 [Windows 深色主题](codex/windows-dark.toml)。在「设置 → 外观 → 代码字体」中选择 `JetBrainsMono NFM`，代码区和内置终端共用这一设置。界面字体保留 `JetBrains Mono`。浅色主题单独设置。

- **只恢复字体**　若直接编辑 `%USERPROFILE%\.codex\config.toml`，在已有的 `[desktop.appearanceDarkChromeTheme.fonts]` 下合并模板中的 `code` 一行即可。
- **恢复整套深色外观**　退出应用，备份本机 `config.toml`，按表合并模板。已有同名表时更新表内的键，避免重复声明。保留本机的模型、项目、插件和其他设置。
- **撤销字体变更**　在外观设置里恢复默认代码字体，或移除本次添加的 `code` 行。重新打开终端，若仍显示旧字体，再完全退出并重启应用。

## 验证终端

在目标应用的 PowerShell 7 终端运行下面一行。依次应看到 Windows 标志、三角分隔符、文件夹、Git 分支、时钟和代码图标。

```powershell
"`u{E70F}  `u{E0B0}  `u{F07C}  `u{F418}  `u{F017}  `u{F121}"
```

进入 Git 仓库后，检查 [Starship](../terminal/README.md#windows) 的彩色分段是否对齐，第二行 `MT` 前应有代码图标。若测试行正常而提示符缺失，检查 PowerShell Profile 和 `$env:STARSHIP_CONFIG`。若仅某个应用的测试行缺图标，检查该应用的字体设置。
