# 我的个人软件配置存档 (MomoPersonalConfiguration)

本项目是个人开发环境与 IDE / Neovim / Starship / Typora 配置的集中管理与备份归档仓库。

- **核心编辑器**：Antigravity IDE (基于 VS Code 架构)
- **Vim 驱动**：[vscode-neovim](https://github.com/vscode-neovim/vscode-neovim) (由本地真实 Neovim 实例驱动)
- **配置入口**：[macOS](macos/README.md) · [Windows](windows/README.md) · [Profile 换机迁移](profiles/README.md) · [快捷键速查](#快捷键速查表)
- **AI 工具**：[Harness 配置中心](harness/README.md) 收录 Codex Desktop 的 Windows 深色主题和终端字体设置。
- **Starship**：先安装[仓库附带的 JetBrainsMono Nerd Font Mono](assets/README.md#终端图标字体)，再为各个终端选择字体，才能显示图标。

## 换机同步

先安装 Bun、Neovim、ripgrep 和需要的编辑器，退出要同步的编辑器。在仓库或迁移包根目录运行下面的命令。只保留需要的目标，例如只同步 VS Code 就用 `bun --no-env-file sync.ts vscode --apply`。

```sh
bun --no-env-file sync.ts vscode agy zed --apply
```

去掉 `--apply` 可以预览。脚本按系统选择编辑器目录下的 `windows/` 或 `macos/`，下文用 `<平台>` 表示这一级。两款 IDE 的 [Profile 清单](profiles/README.md) 也分系统保存。旧文件先备份到 `~/.config-backups/`。两款 IDE 直接引用当前目录的 `nvim/init.lua`，请先把仓库或迁移包放在固定位置。PowerShell 启动入口见 [Windows 终端配置](terminal/README.md#windows)。

## 对比两端配置

| 编辑器 | Windows | macOS |
| --- | --- | --- |
| Antigravity IDE | [设置](agy%20ide/windows/settings.jsonc) · [按键](agy%20ide/windows/keyboards.jsonc) · [Profile](agy%20ide/windows/profiles.json) | [设置](agy%20ide/macos/settings.jsonc) · [按键](agy%20ide/macos/keyboards.jsonc) · [Profile](agy%20ide/macos/profiles.json) |
| VS Code | [设置](vscode/windows/settings.jsonc) · [按键](vscode/windows/keyboards.jsonc) · [Profile](vscode/windows/profiles.json) | [设置](vscode/macos/settings.jsonc) · [按键](vscode/macos/keyboards.jsonc) · [Profile](vscode/macos/profiles.json) |
| Zed | [设置](zed/windows/settings.jsonc) · [按键](zed/windows/keymap.jsonc) · [任务](zed/windows/tasks.jsonc) | [设置](zed/macos/settings.jsonc) · [按键](zed/macos/keymap.jsonc) · [任务](zed/macos/tasks.jsonc) |

例如 `code --diff zed/windows/keymap.jsonc zed/macos/keymap.jsonc` 可以并排查看 Zed 键位。改完后运行 `bun --no-env-file test profiles/platform.test.ts` 检查两端的跳转键和平台设置。首次在 Mac 上使用请先阅读 [Mac 档案说明](macos/README.md#本机适配)。

---

## 目录结构

```text
MomoPersonalConfiguration/
├── README.md              # 个人配置速查手册（本文件）
├── sync.ts                # 按编辑器独立同步，可预览
├── macos/                 # macOS 配置入口和本机路径
├── windows/               # Windows 配置入口和本机路径
├── profiles/              # Profile 迁移脚本和私有项目关联表
├── assets/                # 字体与许可文件
├── harness/               # AI 工具的个人配置与维护说明
├── agy ide/               # Antigravity IDE
│   ├── windows/           # settings.jsonc、keyboards.jsonc、profiles.json
│   ├── macos/             # 与 Windows 文件同名，各自维护
│   └── snippets/          # 此编辑器两端共用
├── vscode/                # VS Code
│   ├── windows/           # settings.jsonc、keyboards.jsonc、profiles.json
│   ├── macos/             # settings.jsonc、keyboards.jsonc、profiles.json
│   └── snippets/          # 此编辑器两端共用
├── nvim/                  # Neovim 专属配置
│   ├── init.lua           # Neovim 主入口
│   └── lua/
│       ├── plugins/       # 插件管理与配置解耦
│       │   ├── init.lua   # 仅负责 lazy.nvim 引导与插件下载声明
│       │   └── config/    # 各插件的独立配置 (hop.lua, surround.lua 等)
│       ├── public/        # 公共基础配置 (Leader 键、公共按键)
│       └── vsc/           # VS Code Neovim 专属配置 (keymap & config)
├── terminal/              # 终端主题与命令行快捷键
│   ├── README.md          # macOS 和 Windows 的加载说明
│   ├── macos/             # zsh 快捷键与 iTerm2 键位文件
│   ├── windows/           # PowerShell 启动入口与 PSReadLine 配置
│   └── starship/          # 两端共用的 Starship 主题
├── typora/                # Typora 自写 Claude 风格主题
│   ├── README.md          # 主题来源与同步说明
│   └── themes/            # claude-like.css、claude-like-dark.css
├── zed/                   # Zed
│   ├── windows/           # settings.jsonc、keymap.jsonc、tasks.jsonc
│   ├── macos/             # settings.jsonc、keymap.jsonc、tasks.jsonc
│   ├── snippets/          # 两端共用
│   ├── source-definition.cjs # JS / TS 源码跳转
│   └── git-graph.cjs      # Git Graph 任务的跨平台终端交互
├── clash/                 # Clash Verge Rev 全局扩展
│   ├── README.md          # DNS、AI 分流与同步说明
│   ├── merge.yaml         # DNS 上游与 Fake-IP 过滤名单
│   └── script.js          # 国内 DNS 策略合并、AI 节点优选与分流
```

---

终端快捷键、Starship 主题及两端的加载方式见 [终端配置说明](terminal/README.md)。

Typora 两套 Claude 风格主题的来源与同步方式见 [Typora 主题说明](typora/README.md)。

Clash Verge Rev 的国内 DNS、AI 分流与全局扩展安装步骤见 [Clash 配置说明](clash/README.md)。

两端共用 Neovim、Starship 主题和各编辑器的代码片段。平台设置、快捷键、IDE 档案和 Zed 任务都用完整文件，方便直接比较。修改某一端不会改写另一端。

## VS Code 的 Git 工作树

Windows 和 macOS 均已开启 `git.detectWorktrees`。打开主仓库后，VS Code 会自动检测关联的工作树，包括工作区目录之外的工作树。在源代码管理面板的「…」菜单中勾选「存储库」（Repositories），即可查看并选择工作树。

## 字体显示

Antigravity IDE、VS Code 和 Zed 的编辑区使用 JetBrains Mono 系列。三款编辑器和 Typora 的 Claude 风格主题优先用新宋体（`NSimSun`）显示中文，缺少新宋体时使用 [仓库附带的 Noto Serif SC](assets/README.md#跨平台中文字体)。终端版 Neovim 的字体由宿主终端管理。

Zed 的编辑区与界面，以及 agyIDE、VS Code 的编辑区关闭字体连字，`>=`、`!=`、`=>` 等运算符按原始字符显示。Zed 通过 `buffer_font_features`、`ui_font_features` 关闭 `calt`、`liga`、`dlig`。agyIDE 和 VS Code 通过 `editor.fontLigatures: false` 控制，并共享到各配置档案。终端保持原有连字行为。

## 格式化（Prettier / Zed / lint-staged / CI）

本仓库通过 npm 管理 Prettier 与 `prettier-plugin-markdown-compact-tables`，版本固定在 `package.json` 和 `package-lock.json`。表格单元格两侧各留一个空格，不按最长内容补齐列宽；保留对齐标记、段落原有换行和 Markdown 中的代码块内容。规则统一放在 `.prettierrc.json`，无需给每张表添加忽略注释。

首次使用安装 Node.js 22.22.1 或更新版本（CI 使用 Node.js 24），在仓库根目录运行：

```sh
npm ci
```

| 命令 | 用途 |
| --- | --- |
| `npm run format` | 格式化 Prettier 支持的仓库文件，包括 Markdown、JSON/JSONC、YAML、CSS 和代码片段 |
| `npm run format:markdown` | 只格式化 Markdown / MDX 文档 |
| `npm run format:check` | 只检查格式，不修改文件；与 CI 使用相同规则 |
| `npx lint-staged` | 只格式化已暂存文件，使用与全仓检查相同的 Prettier 规则 |
| `npm run prepare` | 安装或恢复本仓库的 Husky Git 钩子 |

`npm ci` 会通过 `prepare` 自动安装 Husky。执行 `git commit` 时，`.husky/pre-commit` 调用 lint-staged，自动读取独立的 `lint-staged.config.mjs`，仅处理暂存文件；格式化结果自动重新暂存，失败则阻止提交。部分暂存文件的未暂存改动由 lint-staged 默认机制临时隐藏并恢复，不使用 `git add .`。忽略文件沿用 `.prettierignore`，不支持的文件类型直接跳过。这里检查的是格式，不包含 ESLint 语义检查。

Lua、TOML 和 PowerShell 暂不由这套 Prettier 处理；`.prettierignore` 排除依赖目录、工具缓存和锁文件，避免改写 Neovim 的插件锁定版本。

Zed 打开本仓库后，`.zed/settings.json` 为 Markdown 启用保存格式化与 `Space f f` 手动格式化，使用项目安装的 Prettier 和紧凑表格插件。保留按窗口宽度软换行；长内容仍会自然折行，但不会再插入用于对齐列宽的大段空格。先完成 `npm ci`，再执行格式化；若 Zed 未识别新安装的依赖，可重新打开项目后重试。

`zed/<平台>/settings.jsonc` 是个人设置存档，macOS 本机副本为 `~/.config/zed/settings.json`；它们默认关闭 Markdown 保存格式化，由本仓库的项目设置覆盖。其他仓库需要自行安装并配置此插件，才能获得同样的紧凑表格效果。

GitHub Actions 的 `.github/workflows/format.yml` 在 push 和 Pull Request 时执行 `npm ci --ignore-scripts` 与 `npm run format:check`。CI 使用 `--ignore-scripts`，无需安装 Git 钩子。检查失败时，本地运行 `npm run format` 后提交改动即可；CI 不自动修改或提交文件。

## Zed 着色器语言服务

`zed/<平台>/settings.jsonc` 为 GLSL 使用 `shader-ls` 扩展提供的 `shader-language-server`，GLSL 扩展提供语法高亮；禁用同一语言的 `glsl_analyzer`、`glsl_validator`，避免重复或冲突的诊断。常用 `.frag`、`.vert`、`.glsl` 等后缀已关联 GLSL。HLSL、WGSL 沿用各自的语法扩展和 Shader Language Server。

GLSL 的 `targetClient` 和 `spirvVersion` 均设为 `"None"`，支持 GLSLViewer / WebGL 常见写法：

```glsl
#ifdef GL_ES
precision mediump float;
#endif

void main() {
    gl_FragColor = vec4(1.0);
}
```

启动参数 `--config` 确保旧版扩展启动时也能关闭默认 Vulkan / SPIR-V 限制；运行时设置放在 `lsp.shader-language-server.settings["shader-validator"]`，对应服务端请求的配置节名。修改校验目标时需同时更新启动参数中的 JSON 和运行时 GLSL 设置，再执行 `editor: restart language server`。

不全局强制 GLSL 版本，也不手动定义保留宏 `GL_ES`。WebGL 1 可显式写 `#version 100`；WebGL 2 使用 `#version 300 es`，并用自定义 `out vec4` 输出替代 `gl_FragColor`。服务端的符号分析可能把 `GL_ES` 分支显示为未启用提示，这是预定义宏识别的限制；不代表编译校验失败。

macOS 本机读取 `~/.config/zed/settings.json`，与仓库使用复制同步。当前已安装的服务位于 `/opt/homebrew/bin/shader-language-server`，本机通过 `binary.path` 指向它；仓库存档仅保留跨平台启动参数。换机时需先安装语言服务并按实际位置设置路径，不能只复制配置就假定服务已安装。配置方式见 [Shader Language Server](https://github.com/antaalt/shader-sense/tree/master/shader-language-server) 与 [Zed 语言配置](https://zed.dev/docs/configuring-languages)。

Windows 本机读取 `%APPDATA%\Zed\settings.json`，同样与仓库存档独立。Shader Language Server 1.6.2 安装在 `D:\Devs\shader-language-server\`，保留同目录的 `dxcompiler.dll`、`dxil.dll`；本机 `lsp.shader-language-server.binary.path` 指向该目录的 `shader-language-server.exe`。仓库存档不写入 Windows 专属路径。

glslViewer 3.5.2 安装在 `D:\Devs\glslViewer\`，用户 PATH 包含其 `bin` 目录及上述语言服务目录。当前下载的 Windows EXE 实际依赖 FFmpeg 8 DLL，已在 `bin` 中配套 FFmpeg 8.1.2 的共享库；[发布说明](https://github.com/patriciogonzalezvivo/glslViewer/releases/tag/3.5.2) 仍标注 FFmpeg 4.4，重新安装时应检查 EXE 实际依赖，不能直接混用系统中的其他主版本 DLL。

安装后重新打开终端，运行 `glslViewer 路径\shader.frag` 预览着色器。Zed 已打开时执行 `editor: restart language server`；若终端尚未识别新 PATH，完整退出并重新启动 Zed。

## 代码片段（agyIDE / VS Code / Zed）

| 项目 | 说明 |
| --- | --- |
| agyIDE 存档 | `agy ide/snippets/`，对应 `%APPDATA%\Antigravity IDE\User\snippets\` |
| VS Code 存档 | `vscode/snippets/`，对应 `%APPDATA%\Code\User\snippets\`。另有 `cheader`、`vue3`、`line`、`sdiv`、`tscom` |
| Zed 配置 | `zed/snippets/`，对应 `%APPDATA%\Zed\snippets\`；按语言拆分 |
| 块状横幅标题 | `banner` / `box` / `bheader` / `bsec`，按语言插入对应 3 行等号块状横幅，标题占位为 `SECTION_NAME` |
| 分区标题 | `header` / `section` / `divider` / `sec`，按语言插入对应注释分隔线，标题占位为 `SECTION_NAME` |
| 短等号分隔线 | `sline`，按语言插入对应单行短等号分隔线（`=============`），标题占位为 `SECTION_NAME` |
| 简单分隔线 | agyIDE 已移除旧 `Comment.code-snippets`（`dline` / `dl`），改用 `header` / `box`；Zed 的已有分隔线片段暂时保留 |
| 使用 | Vim Insert 模式输入触发词，在补全列表中接受片段，再填写标题 |
| 后续同步 | 将对应仓库目录内的片段复制到上述本机目录；不是自动双向同步，同名文件覆盖前先合并本机修改 |
| Zed 适配 | 触发词别名拆成独立条目；Vue 使用 `vue.js.json`、TSX 使用 `tsx.json`、C# 使用 `csharp.json`；EditorConfig 使用 `#` 注释 |

Zed 的语言文件命名及多前缀限制见 [官方片段说明](https://zed.dev/docs/snippets)。未安装的语言扩展需先启用；此处不安装扩展。

# 快捷键速查表

> **前缀说明**：`<leader>` 键已映射为空格键 <kbd>Space</kbd>。

## 编辑器平台快捷键

| 操作 | macOS | Windows | 适用范围 |
| --- | --- | --- | --- |
| 快速打开文件 | `Cmd+Shift+N` | `Ctrl+Shift+N` | 替代同键的新建窗口 |
| 关闭当前标签页 | `Cmd+Shift+W` | `Ctrl+Shift+W` | 替代同键的关闭窗口 |
| 切换左侧栏 | `Cmd+B` | `Ctrl+B` | 文件树 |
| 切换右侧栏 | `Cmd+Option+B`，Antigravity IDE 也可用 `Cmd+Shift+L` | `Ctrl+Alt+B` | 辅助栏 / 右 Dock |
| 切换底部面板 | `Cmd+Shift+J` | `Alt+Shift+J` | 终端 / 输出 |
| 聚焦 Git 面板 | `Cmd+Shift+G` | `Ctrl+Shift+G` | 编辑器或工作区 |
| 打开 AI | `Cmd+Shift+I` | `Ctrl+Shift+I` | Antigravity IDE 附加选区并聚焦，VS Code 打开 Chat，Zed 切换 Agent 焦点 |
| 从集成终端返回编辑器 | `Cmd+Shift+Enter` | `Ctrl+Shift+Enter` | 仅终端获得焦点时生效，Windows 的 agy 未绑定 |
| 复制 / 粘贴 / 剪切 | `Cmd+C/V/X` | `Ctrl+C/V/X` | 编辑器系统剪贴板 |
| 复制文件绝对路径 | `Cmd+Shift+C` | `Ctrl+Shift+C` | 文件树 |
| 复制文件相对路径 | `Option+Shift+C` | `Alt+Shift+C` | 文件树，VS Code 和 macOS agy 在编辑区也可使用 |
| 调整当前区域尺寸 | `Control+Option+H/J/K/L` | `Ctrl+Alt+H/J/K/L` | 编辑分屏和侧栏；Zed 也可调整终端 Dock |
| 临时显示内联提示 | `Control+Option`（Antigravity IDE / VS Code）；`Cmd+Option`（Zed） | `Ctrl+Alt` | 按住显示，松开隐藏 |

macOS 保留常用的 Ctrl 兼容键位，Zed 的 Vim 模式使用系统 Command 剪贴板键。Windows 的 `Ctrl+Esc` 打开系统开始菜单，macOS 的 `Cmd+Option+H` 隐藏其他应用。

Antigravity IDE 的 AI 快捷键会把编辑器选区加入输入框，可继续编辑后发送。macOS 的 `Cmd+L` 已停用，`Cmd+Shift+L` 用于右侧栏。运行构建任务用 `Control+Cmd+B`。

## 终端命令行与历史建议

| 操作 | macOS（iTerm2 + zsh） | Windows（PowerShell 7） |
| --- | --- | --- |
| 光标在行尾时接受整条灰字建议 | `→` | `→` |
| 查找、补全文件路径和命令参数 | `Tab` | `Tab` |
| 在已输入的文字中按词向左 / 向右移动 | `Option+←` / `Option+→` | `Ctrl+←` / `Ctrl+→` |
| 接受灰字里的下一个词 | `Option+→` | `Alt+→` |
| 向左删除一个词 | `Option+Backspace` | `Ctrl+Backspace` |
| 仅按词移动，行尾不接收灰字 | `Cmd+←` / `Cmd+→` | `Ctrl+←` / `Ctrl+→` |

例如历史里有 `flutter emulators`，输入 `flut` 后用逐词补全键先补到 `flutter`，再按一次补上 `emulators`。灰字建议不会随逐词移动键一并填入。

加载步骤见 [macOS 配置](terminal/README.md#macos)和 [Windows 配置](terminal/README.md#windows)。

---

## 符号跳转（Antigravity IDE / VS Code / Zed）

在 Normal 模式下将光标放在符号上，依次按下两个键，不用按空格，也不依赖 JetBrains 键位扩展。

忘记按键时，在 VS Code 或 Antigravity IDE 里右键点击符号，查看跳转命令右侧的提示。`G D` 表示依次按 `g`、`d`，不用按 Shift。`F12` 和 `Shift+F12` 仍可用。菜单提示由各自的 `keyboards.jsonc` 提供，编辑区中的按键由 Neovim 处理。

| 按键 | 操作 | 例子 |
| --- | --- | --- |
| `gd` | 跳到定义 | 查看导入函数的定义，依赖包可能先打开 `.d.ts` |
| `gy` | 跳到类型定义 | 从变量跳到它的类型或接口 |
| `gs` | 跳到源码 | JS / TS 中查找声明背后的源码，其他语言与 `gd` 相同 |
| `gi` | 跳到实现 | 从接口跳到实现类或实现方法 |
| `gr` | 查找引用 | 查看使用该符号的位置 |

IDE 通过 `nvim/lua/vsc/keymapVscode.lua` 和 vscode-neovim 加载。Zed 使用 `zed/<平台>/keymap.jsonc`。这些键位优先于原来的 `gi`（回到上次插入位置）、`gs` 和 `gr…` 组合。重命名用 `Shift+F6`，代码操作用 `Alt+Enter`，大纲用 `Ctrl+Shift+B`。独立 Neovim 保留原键位。

Zed 的 JS / TS `gs` 使用 `zed/<平台>/tasks.jsonc` 中的 `Go to Source Definition` 任务。将任务合并到用户 `tasks.json`，并把 `zed/source-definition.cjs` 放在同一目录。任务读取磁盘文件，**有改动先按 `Space f s` 保存**。需要 `node` 和 `zed` 在 PATH 中。脚本优先使用 Zed 的 vtsls 或 typescript-language-server 附带的 `tsserver.js`，也可用环境变量 `ZED_TSSERVER_PATH` 指定完整路径。查询有多个结果时打开第一处，没有可用源码时可按 `gd`。

## 一、 VS Code / IDE 全局面板与界面快捷键 (`keyboards.jsonc`)

Zed / Antigravity IDE / VS Code 使用 `Alt+Enter`（macOS 为 `Option+Enter`）打开代码操作菜单（快速修复与重构），在代码编辑区 Normal、Insert、Visual 模式均可使用；Zed 原 `g .` 已解绑。可用操作取决于语言服务与光标位置。

Zed、Antigravity IDE 和 VS Code 共用调用层级快捷键。将光标放在函数或方法名上，语言服务需要支持调用层级。

| 快捷键 | 动作 |
| --- | --- |
| `Alt+Shift+G` | 显示传入调用，查看谁调用了当前符号 |
| `Alt+Shift+H` | 显示传出调用，查看当前符号调用了谁 |

| 快捷键 | 动作 / 命令 | 功能说明 |
| :-- | :-- | :-- |
| <kbd>Ctrl</kbd> + <kbd>H/J/K/L</kbd> | `workbench.action.navigate...` | 在编辑器、文件树和底部面板等可见区域间，按左/下/上/右切换焦点 |
| <kbd>Ctrl</kbd> + <kbd>H/L</kbd> | `workbench.action.compareEditor.focusSecondarySide` / `focusPrimarySide` | 在 Antigravity IDE 和 VS Code 的并排文本 Diff 中聚焦左侧原始版本 / 右侧修改版本 |
| <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>J</kbd> | `editor.action.joinLines` | 编辑器内合并当前行与下一行 |
| <kbd>Shift</kbd> + <kbd>F6</kbd> | `editor.action.rename` | 重命名光标处符号及其引用 |
| <kbd>Shift</kbd> + <kbd>Alt</kbd> + <kbd>M</kbd> | `view.problems` | 快速聚焦**错误与问题面板** |
| <kbd>Ctrl</kbd> + <kbd>F11</kbd> | `toggleMaximizedPanel` | **最大化 / 恢复**底部面板 |
| <kbd>Ctrl</kbd> + <kbd>F12</kbd> | `toggleMaximizedAuxiliaryBar` | **最大化 / 恢复**右侧辅助栏 |
| <kbd>Ctrl</kbd> + <kbd>Q</kbd> 或 `gh` | `editor.action.showHover` | **一次按键显示并聚焦文档**（`focus: autoFocusImmediately`）；`j/k`、`Ctrl+E/Y` 或 `e/y` 滚动，`d/u` 或 `Ctrl+D/U` 翻页，`q/Esc` 关闭 |
| <kbd>Alt</kbd> + <kbd>J</kbd> | `workbench.action.compareEditor.nextChange` | 在 Diff 对比视图中跳转到**下一个差异变更块** (Next Change) |
| <kbd>Alt</kbd> + <kbd>K</kbd> | `workbench.action.compareEditor.previousChange` | 在 Diff 对比视图中跳转到**上一个差异变更块** (Previous Change) |

解除 `Ctrl+E` 的快速打开绑定，保留 Vim 的向下滚动。`Ctrl+Shift+C` 在非终端场景用于复制绝对路径，`Ctrl+K/L` 用于方向导航。

---

## 二、 Neovim 核心按键 (`nvim/lua/vsc/keymapVscode.lua`)

### 1. 查找与检索

| 模式 | 快捷键 | 功能说明 |
| :-: | :-- | :-- |
| `n` / `x` | <kbd>/</kbd> | **直接触发 VS Code 原生搜索栏**（选中文本时自动填入选区） |
| `n` | `<leader>fw` | 当前文件内查找（与 `/` 效果一致） |
| `n` | `<leader>fa` | 快速检索并打开文件 (Quick Open) |
| `n` | `<leader>fg` | 全局文字搜索 (Live Grep / Find in Files) |
| `n` | `<leader>fb` | 查看已打开的文件与标签页列表 (Buffers) |
| `n` | <kbd>Esc</kbd> | 清除高亮标记 (`:nohlsearch`) |

---

### 2. 文件与格式化

| 模式 | 快捷键 | 功能说明 |
| :-: | :-- | :-- |
| `n` | `<leader>ff` | **整个文件全局格式化** (`formatDocument`) |
| `x` | `<leader>ff` | **仅对当前选中选区进行局部格式化** (`formatSelection`) |
| `n` | `<leader>fs` | 保存当前文件 |
| `n` | `g` + <kbd>Space</kbd> | 在 Git Diff 视图中打开对应的真实文件 (`git.openFile`，对齐 Zed) |

---

### 3. 分屏大小调整（微调模式与预设）

| 快捷键 | 功能说明 |
| :-- | :-- |
| **`<leader>r`** 或 **`<C-w>r`** | **进入分屏微调模式（0ms 瞬发）**，进入后：<br>• <kbd>h</kbd> / <kbd>l</kbd>：左右宽度精细微调（1个单位）<br>• <kbd>j</kbd> / <kbd>k</kbd>：上下高度精细微调（1个单位）<br>• <kbd>H</kbd> / <kbd>L</kbd>：左右宽度大步快调（5个单位）<br>• <kbd>J</kbd> / <kbd>K</kbd>：上下高度大步快调（5个单位）<br>• <kbd>x</kbd>：直接左右对调分屏<br>• <kbd>=</kbd>：平分分屏；<kbd>m</kbd>：最大化分屏<br>• <kbd>Esc</kbd> / <kbd>Enter</kbd> / <kbd>Space</kbd> / <kbd>q</kbd>：**退出微调模式** |
| **`<leader>wm`** 或 `<C-w>_` | **一键最大化当前分屏** / 再次按下恢复并列 |
| **`<leader>w=`** 或 `<C-w>=` | **一键平分所有窗口宽度** (50% / 50%) |

---

### 4. 屏幕与文件交换调度（记忆法则：小写文件，大写分屏组）

| 快捷键 | 功能分类 | 说明 |
| :-- | :-: | :-- |
| **`<leader>wx`** 或 `<C-w>x` | **左右对调** | 左右分屏整组位置极速互换 |
| **`<leader>wh`** | 单文件 | 把当前文件（Tab）甩到 **左侧** 分屏 |
| **`<leader>wl`** | 单文件 | 把当前文件（Tab）甩到 **右侧** 分屏 |
| **`<leader>wj`** | 单文件 | 把当前文件（Tab）甩到 **下方** 分屏 |
| **`<leader>wk`** | 单文件 | 把当前文件（Tab）甩到 **上方** 分屏 |
| **`<leader>wH`** | 整组分屏 | 整个分屏组 **向左移** |
| **`<leader>wL`** | 整组分屏 | 整个分屏组 **向右移** |
| **`<leader>wJ`** | 整组分屏 | 整个分屏组 **向下移** |
| **`<leader>wK`** | 整组分屏 | 整个分屏组 **向上移** |

---

### 5. 标签页与窗口光标导航

| 快捷键 | 功能说明 |
| :-- | :-- |
| <kbd>J</kbd> / <kbd>K</kbd> | 在顶部 Tab 标签页之间**向左 / 向右**快速轮转切换 |
| <kbd>Ctrl</kbd> + <kbd>h/j/k/l</kbd> | 在拆分窗口（Group）之间**直接切换光标焦点** |
| `<leader>cc` | 关闭当前编辑器 Tab |
| `<leader>ca` | 关闭全部编辑器 Tab |

---

### 6. 代码折叠与行选区

| 快捷键 | 功能说明 |
| :-- | :-- |
| `j` / `k` | Normal/字符选区沿用视觉行移动；`V` 由 Neovim 保持整行选区和固定起点，按逻辑行增减，并跳过当前视口可见范围之间的折叠内容 |
| `zc` / `zo` | 折叠 / 展开当前代码块 |
| `za` | 切换当前代码块折叠状态 |
| `zC` / `zO` | 递归折叠 / 递归展开 |
| `zM` / `zR` | 全部折叠 / 全部展开 |

`V` 的 `j/k`（含数字前缀）不改写 VS Code Selection，避免扩展把行选区同步成字符选区。折叠识别限于当前视口，视口外的行按逻辑行移动；长距离移动经过视口外折叠仍可能展开它。

映射回归检查：`nvim --headless --clean -u NONE -l nvim/tests/visual_line.lua`。测试使用真实 Neovim 选区和复制行为，模拟 VS Code 可见范围；不代替 agyIDE 实机验证。

---

### 7. 插件特色增强 (纯编辑利器)

#### ① Hop 快速精准跳转 (`smoka7/hop.nvim`)

| 快捷键 | 跳转维度 | 行为说明 |
| :-- | :-: | :-- |
| `<leader><leader>w` | 单词首字母 | 屏幕所有单词首字母打出字母标记，一键飞跳 |
| `<leader><leader>l` | 目标行 | 屏幕所有代码行首打出字母标记，精准跳行 |
| `<leader><leader>co` | 单字符 | 敲一个字符，全屏匹配该字符位置直达 |
| `<leader><leader>cd` | 双字符 | 敲两个连续字符，全屏高精度快速定位 |
| `<leader><leader>f` | 正则/模式 | 输入任意字符串或正则，高亮匹配并快速跳转 |

---

#### ② 符号包裹增强 (`kylechui/nvim-surround`)

支持与各类文本对象搭配使用：

| 动作类型 | 快捷键组合 | 代码示例（`word` 为光标词） | 结果说明 |
| :-- | :-- | :-- | :-- |
| **添加包裹** (`ys`) | `ysiw)` 或 `ysiw(` | `word` ➡️ `(word)` | 为当前单词添加圆括号 |
| **添加引号** (`ys`) | `ysiw"` 或 `ysiw'` | `word` ➡️ `"word"` | 为当前单词添加双引号 |
| **修改包裹** (`cs`) | `cs"'` | `"word"` ➡️ `'word'` | 将双引号替换为单引号 |
| **修改为标签** (`cs`) | `cs'<q>` | `'word'` ➡️ `<q>word</q>` | 将单引号替换为 HTML/XML 标签 |
| **删除包裹** (`ds`) | `ds"` | `"word"` ➡️ `word` | 剔除外层双引号 |
| **删除括号** (`ds`) | `ds(` 或 `ds)` | `(word)` ➡️ `word` | 剔除外层圆括号 |
| **Visual 选区包裹** | 选中文本后按 <kbd>S</kbd> + <kbd>"</kbd> | `[选中文本]` ➡️ `"[选中文本]"` | 将整段选区用目标符号包裹 |

---

#### ③ 强化文本对象 (`echasnovski/mini.ai`)

以动词（`d` 删、`c` 改、`y` 复制、`v` 选中）+ 文本对象组合使用：

| 目标对象 | 关键按键 | 真实场景示例 | 效果与收益 |
| :-- | :-: | :-- | :-- |
| **函数参数** (`a`) | **`daa`** | `fn(user, id█, msg)` ➡️ `fn(user, msg)` | **删除一个参数**，包含相邻逗号；复杂表达式应先用 `vaa` 检查选区 |
| **函数参数** (`a`) | **`cia`** | `fn(user, id█, msg)` ➡️ `fn(user, █, msg)` | **清空并修改当前参数**，保留逗号，立刻打字输入新参数 |
| **调用内部** (`f`) | **`cif`** | `fn(a, b█)` ➡️ `fn(█)` | 清空函数调用的参数部分，保留函数名与括号（Neovim mini.ai） |
| **整个调用** (`f`) | **`daf`** | `fn(a, b█)` ➡️ 整个调用被删除 | 删除函数调用；不是删除函数定义（Neovim mini.ai） |
| **智能引号** (`q`) | **`ciq`** | `'str'`, `"str"`, `` `str` `` ➡️ 引号内清空 | **通杀所有引号**，无需肉眼区分单双引号或反引号，直接改引号内 |
| **智能括号** (`b`) | **`cib`** | `(...)`, `[...]`, `{...}` ➡️ 括号内清空 | **通杀所有括号**，自动匹配最近的一对圆/方/花括号 |

---

## 三、 Zed 编辑器专属适配与对齐（`zed/<平台>/settings.jsonc` 和 `zed/<平台>/keymap.jsonc`）

Zed 使用内置 Vim 模式。本仓库尽量沿用 Antigravity IDE / Neovim 的快捷键习惯；文本对象的具体范围可能因编辑器实现而不同。

Antigravity IDE 的 Neovim 和 Zed 使用系统剪贴板。Vim 的 `y` / `d` / `p` 与系统剪贴板共用内容。macOS 和 Windows 的界面与剪贴板键位见[编辑器平台快捷键](#编辑器平台快捷键)。

### 1. 全局面板与界面控制

| 快捷键 | 所在作用域 | Zed Action | 功能 |
| --- | --- | --- | --- |
| `Ctrl+Shift+B` | `Workspace` / `Editor` | `outline_panel::ToggleFocus` | 打开并聚焦大纲 |
| `Shift+F6` | `Editor`（非补全菜单） | `editor::Rename` | 重命名光标处符号及其引用 |
| `Alt+J/K` | `Editor`（非补全菜单） | `editor::GoToHunk` / `editor::GoToPreviousHunk` | 跳转到下一个 / 上一个 Git 差异块 |
| `Alt+Shift+M` | `Workspace` | `diagnostics::Deploy` | 打开诊断面板 |

在 macOS 上，主编辑区的 `Cmd+Shift+G` 聚焦 Git 面板，搜索输入框中的同键仍可查找上一个匹配。Normal 和 Visual 模式使用 `Ctrl+Shift+J` 合并行。

### 2. Zed Vim 模式对齐按键表 (Normal 模式)

> **冲突防护机制**：核心按键均受 `!menu` 约束保护，弹出代码补全下拉建议时绝不抢按键；同时在编辑器内压制 Vim 默认的 `ctrl-j` (光标下移) 与 `ctrl-b` (向上翻页)。

| 场景分类 | 快捷键 | Zed Action 命令 | 功能说明与机制 |
| :-- | :-- | :-- | :-- |
| **检索查找** | <kbd>/</kbd> | `vim::Search` | **保持 Vim 原生搜索**（支持 `n` / `N` 上下快速跳词） |
| **检索查找** | `<leader>fw` | `buffer_search::Deploy` | 调出 Zed 原生底部 GUI 搜索输入条 |
| **检索查找** | `<leader>fa` | `file_finder::Toggle` | 快速检索打开文件 (Quick Open) |
| **检索查找** | `<leader>fg` | `pane::DeploySearch` | 全局文字搜索 (Live Grep) |
| **检索查找** | `<leader>fb` | `tab_switcher::Toggle` | 查看已打开的标签列表 (Buffers) |
| **文件与格式** | `<leader>fs` | `workspace::Save` | 保存当前文件 |
| **文件与格式** | `<leader>ff` | `editor::Format` | **文档格式化** (Visual 模式下局部格式化) |
| **文件与格式** | <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>J</kbd> | `editor::JoinLines` | 合并当前行与下一行（仅 Vim 编辑器且不在补全菜单时生效） |
| **标签页轮转** | <kbd>J</kbd> / <kbd>K</kbd> | `pane::ActivatePrevItem` / `NextItem` | 快速在顶部 Tab 标签间**向左 / 向右**轮转 |
| **标签页关闭** | `<leader>cc` | `pane::CloseActiveItem` | 关闭当前 Tab |
| **标签页关闭** | `<leader>ca` | `pane::CloseAllItems` | 关闭全部 Tab |
| **差异块跳转** | <kbd>Alt</kbd> + <kbd>j</kbd> / <kbd>k</kbd> | `editor::GoToHunk` / `editor::GoToPreviousHunk` | 跳转到**下一个 / 上一个 Git 差异块 (Hunk)**（编辑与 Diff 视图均生效） |
| **LSP 悬停** | <kbd>Ctrl</kbd> + <kbd>Q</kbd> 或 `gh` | `editor::Hover` | 显示文档后，Normal 模式用 `Ctrl+E/Y` 向下/上小步滚动，`Ctrl+D/U` 向下/上翻动，`Esc` 关闭；无需先聚焦。裸 `j/k/d/u/q` 保留 Vim 含义 |
| **跨分屏聚焦** | <kbd>Ctrl</kbd> + <kbd>h/j/k/l</kbd> | `workspace::ActivatePane...` | 在中央编辑器分组间按左/下/上/右切换焦点（压制 Vim `ctrl-j`）；文件树中 <kbd>Ctrl</kbd> + <kbd>l</kbd> 回到中央编辑器 |
| **分屏精细微调** | `<leader>r` + <kbd>h/j/k/l</kbd> | `vim::ResizePane...` | **单步精细微调**分屏大小（左/右/下/上） |
| **分屏大步快调** | `<leader>r` + <kbd>H/J/K/L</kbd> | `action::Sequence` | **大步快速调宽/调窄**（连调 5 档） |
| **按焦点调整尺寸** | 编辑器/Dock：<kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>h/l/j/k</kbd>（macOS 为 `Control+Option`） | 编辑器：`vim::ResizePane…`；Dock：`workspace::…ActiveDockSize` | **焦点在哪里，就调整哪里**：编辑器组调整相邻分隔线；文件树、预览或终端调整当前 Dock 高度与宽度 |
| **平分所有分屏** | `<leader>r=` 或 `<leader>w=` | `workspace::ResetPaneSizes` | **一键平分所有窗口宽度** (50% / 50%) |
| **分屏最大化** | `<leader>wm` 或 `<leader>rm` | `workspace::ToggleZoom` | **最大化当前分屏** / 再次按下恢复并列 |
| **单文件投掷** | `<leader>w` + <kbd>h/j/k/l</kbd> | `workspace::MoveItemToPaneInDirection` | 将当前单个文件**投掷到左/下/上/右**分屏 |
| **分屏组互换** | `<leader>wx` | `workspace::SwapPaneAdjacent` | **左右分屏整组极速对调** |
| **分屏组移动** | `<leader>w` + <kbd>H/J/K/L</kbd> | `workspace::SwapPane...` | 整个分屏组**向左/下/上/右**对调交换 |

---

### 3. Zed 常用扩充文本对象

在 `zed/<平台>/keymap.jsonc` 中将 mini.ai 常用的 `a`、`q`、`b` 对象键绑定到 Zed 原生动作。Normal 模式先按 `d/c/y` 再输入 `i/a` 与对象键；Visual 模式直接输入 `i/a` 与对象键。无需安装 Neovim 插件。

| 对象 | 只操作内部 | 包含外层 | Zed 原生动作 |
| :-- | :-- | :-- | :-- |
| 参数 `a` | `dia` 删除、`cia` 修改、`via` 选中 | `daa` 删除参数及相邻逗号 | `vim::Argument` |
| 任意引号 `q` | `diq` 删除、`ciq` 修改、`viq` 选中 | `daq` 连引号一起删除 | `vim::MiniQuotes` |
| 任意括号 `b` | `dib` 删除、`cib` 修改、`vib` 选中 | `dab` 连括号一起删除 | `vim::MiniBrackets` |

例如在 `vim.keymap.set('n', '<C-h>', '<C-w>h', { desc = 'Go to left window' })` 中，把光标放到 `Go` 的 `G` 上，`diq` 的目标是将该字符串变成 `''`；`ciq` 则在删除内容后进入 Insert 模式。可先用 `viq` 查看选区，再按 `d`。

参数对象依赖语言解析；引号、括号的匹配和搜索范围以 Zed 为准，不保证与 mini.ai 完全一致。Normal 模式单独的 `a/b/q` 不受影响。`b` 文本对象从原生的圆括号扩展为任意括号；仅要圆括号时用 `i(`/`a(`。

本次不扩展 `f`：Zed 原生 `if/af` 是函数定义/函数体对象，mini.ai 默认 `if/af` 是函数调用对象，两者不同。`in/an/il/al` 也未在 Zed 中映射。参考 [Zed Vim 文档](https://zed.dev/docs/vim) 与 [mini.ai 文档](https://github.com/nvim-mini/mini.ai/blob/main/doc/mini-ai.txt)。

### 4. Git Graph 右键菜单

全局 `tasks.json` 中带 `"git-command"` 标签的任务会出现在 Git Graph 的提交或引用标签右键菜单中，默认在选中的仓库根目录运行。参考 [Zed Tasks 文档](https://zed.dev/docs/tasks#custom-git-commands)。

- 将 `zed/<平台>/tasks.jsonc` 复制为全局 `tasks.json`，并把 `zed/git-graph.cjs` 放在同一目录。已有全局任务时，合并 Git Graph 条目。Windows 使用 `%APPDATA%\Zed\`，macOS 使用 `~/.config/zed/`，Linux 使用 `${XDG_CONFIG_HOME:-$HOME/.config}/zed/`（Flatpak 优先读取 `FLATPAK_XDG_CONFIG_HOME`）。使用自定义配置目录时，可通过 `ZED_GIT_GRAPH_DIR` 指定脚本所在目录。
- 交互任务要求 Zed 终端的 PATH 中有 `node` 和 `git`。复制标题在 Windows 使用 `clip.exe`，macOS 使用 `pbcopy`，Linux 可使用 `wl-copy`、`xclip` 或 `xsel`。
- `Create Tag…` 从 Zed 1.24.2 起使用原生弹窗。自定义任务的分支名、父提交、Reset 模式和确认信息在 Zed 内置终端输入。 [Zed 1.24.2 发布说明](https://zed.dev/releases/stable/1.24.2)

| Zed 菜单项 | 行为 |
| --- | --- |
| Create Branch... | 输入分支名，从所选提交建分支，可选择同时切换过去 |
| Delete Branch... | 从引用标签选择本地分支，输入 `y` 删除，或输入 `force` 后再次确认强删。Git 会保护已检出的分支 |
| Checkout | 检出所选提交（游离 HEAD），或检出右键点击的分支或标签 |
| Cherry Pick / Revert | 普通提交直接执行，合并提交先选择以哪个父提交为基准 |
| Drop Commit... | 确认后移除当前历史中的单父提交。若重放区间含合并提交，改用交互式 rebase |
| Merge into Current Branch / Rebase Current Branch Here | 将所选提交合入当前分支，或以它为基准变基 |
| Reset Current Branch Here... | 选择 Soft、Mixed 或 Hard，Hard 另行确认 |
| Copy SHA / Copy Commit Subject | 复制完整哈希或提交标题 |

---

# 🧠 Vim 文本对象（Text-objects）核心心法指南

> 如果说普通编辑器的操作是**“按住鼠标拖选”**，那么 Vim 的文本对象就是**“语法式命令”**。学会这套公式，您就可以组合出上百种精准编辑动作。

### 1. 核心语法公式

$$\text{操作指令} = \textbf{【动词 Verb】} + \textbf{【介词 Modifier】} + \textbf{【目标对象 Noun】}$$

#### ① 动词（Verb - 你想做什么？）

- **`d`**（Delete）：删除
- **`c`**（Change）：**修改**（删除目标并**立即进入输入模式**，最常用！）
- **`y`**（Yank）：复制
- **`v`**（Visual）：高亮选中

#### ② 介词（Modifier - 选取的范围有多大？）

- **`i`**（**Inside / 内部**）：**只要里面的内容**，保留外层的引号、括号或逗号。
- **`a`**（**Around / 包含**）：**连同外壳一起处理**（包括两端的引号、括号，或者参数后的逗号与空格）。

#### ③ 目标对象（Noun - 你要对谁动手？）

- **基础文本**：`w`（单词 Word）、`s`（句子 Sentence）、`p`（段落 Paragraph）
- **基础符号**：`"`（双引号）、`'`（单引号）、`(` 或 `)`（圆括号）、`{` 或 `}`（花括号）、`[` 或 `]`（方括号）、`t`（HTML/XML 标签 Tag）
- **`mini.ai` 专属增强**：
  - `a`（函数入参 Argument，自动处理逗号）
  - `f`（函数调用 Function call；Zed 的同名对象含义不同）
  - `q`（通杀任何单/双/反引号 Quote）
  - `b`（通杀任何圆/方/花括号 Bracket）

---

### 2. `i` (Inside) 与 `a` (Around) 的直观对照

以字符串 `"hello world"` 和函数调用 `fn(a, b, c)` 为例：

| 初始代码（光标在单词上） | 操作指令 | 处理后结果 | 核心区别 |
| :-- | :-: | :-- | :-- |
| `"hel█lo world"` | **`di"`** | `""` | **只删内容**，保留外层的双引号 |
| `"hel█lo world"` | **`da"`** | _(完全消失)_ | **连皮带肉**，连同两边的双引号一起删除 |
| `fn(user, ag█e, msg)` | **`cia`** | `fn(user, █, msg)` | **保留逗号**，只把参数清空等待打入新内容 |
| `fn(user, ag█e, msg)` | **`daa`** | `fn(user, msg)` | **连同逗号空格抹平**，直接把整个参数剔除 |
| `{ let x = 1█; return x; }` | **`ci{`** | `{ █ }` | **保留大括号**，清空内部代码立刻重写 |
| `{ let x = 1█; return x; }` | **`da{`** | _(完全消失)_ | **整块删除**，包含大括号，不包含函数头 |

---

### 3. 日常写代码最高频“组合拳” TOP 10

| 场景需求 | 快捷键组合 | 读法助记 |
| :-- | :-: | :-- |
| **修改当前单词** | **`ciw`** | Change Inside Word（清空当前词并打字） |
| **删除当前单词（清理空格）** | **`daw`** | Delete Around Word（连同词后的空格一起删） |
| **快速修改任何引号里的文字** | **`ciq`** | Change Inside Quote（无需看是单引号还是双引号） |
| **快速修改任何括号里的内容** | **`cib`** | Change Inside Bracket（不管是圆括号还是大括号） |
| **删除函数入参（自动收拾逗号）** | **`daa`** | Delete Around Argument（重构删入参神器） |
| **修改函数入参（保留逗号）** | **`cia`** | Change Inside Argument（重写入参神器） |
| **清空当前花括号内部代码** | **`ci{`** | Change Inside Curly Brackets（保留花括号） |
| **删除当前花括号代码块** | **`da{`** | Delete Around Curly Brackets（包含花括号） |
| **复制整个引号里的内容** | **`yiq`** 或 **`yi"`** | Yank Inside Quote（纯文本直接进剪贴板） |
| **快速选中 HTML/JSX 标签内部** | **`cit`** | Change Inside Tag（清空 `<div>...</div>` 内部） |

### 4. 扩展：下一组 / 上一组文本对象

mini.ai 默认提供位置修饰符：`n` 表示 **next（下一组）**，`l` 表示 **last（上一组）**。本仓库 Neovim 配置保留了 `in/an/il/al` 默认映射。以下按键用于 Neovim/agyIDE，未映射到 Zed。普通 `i/a` 也不一定要求光标在目标内：mini.ai 默认先找覆盖目标，找不到时查找下一组；加入 `n/l` 则明确指定搜索方向。

| 操作 | 拆开读 | 场景 |
| :-- | :-- | :-- |
| `cin(` | Change + Inside + Next + `(` | 光标在行首，清空后方下一组圆括号内部。 |
| `dan(` | Delete + Around + Next + `(` | 删除后方下一组圆括号及其内容。 |
| `cil{` | Change + Inside + Last + `{` | 清空光标前一组花括号内部。 |
| `dal"` | Delete + Around + Last + `"` | 删除光标前一组双引号及其内容。 |

这里的 `n` / `l` 不是可独立执行的命令：它们必须位于 `i` 或 `a` 之后、具体对象键之前。以 `cin(` 为例，顺序就是 `c` → `i` → `n` → `(`。这种操作的价值是“不先移动光标，直接对邻近结构编辑”。

例如 `█foo(a) + bar(b)` 中执行 `cin(` 会清空 `foo` 的括号内部并进入 Insert 模式，得到 `foo(█) + bar(b)`。在 Zed 中可先移动到目标内，再执行 `ci(` 或 `cib`。

## 多光标选择（agyIDE / Zed）

按键依次输入；大写 `N` 表示 `Shift+N`。

| 按键 | agyIDE（Normal） | Zed（Normal / Visual） |
| --- | --- | --- |
| `Space w n` | 记录当前词，移动到下一个候选 | 添加下一个同名选区 |
| `Space w N` | 记录当前词，移动到上一个候选 | 添加上一个同名选区 |
| `Space w s` | 原地选中 / 取消当前单词，保留其他记录 | 未绑定：暂无已确认的等价原生命令 |
| `Space w > / <` | 跳过当前候选，向后 / 向前查找 | 替换最近选区为下一个 / 上一个匹配 |
| `Space w a` | 全选同名词并进入原生多光标编辑 | 全选同名词，按 `c` 替换 |
| `Space w c` | Visual：记录选区；Normal：接 `iw` 记录当前词 | 未绑定 |
| 开始替换 | `Space w e` → 输入新文字 | 选好后 `c` → 输入新文字 |
| 清空记录 | 编辑前按 `Space w q` | — |
| 结束编辑 | `Esc` | `Esc` |
| 注意 | 最后跳到的候选尚未记录，用 `Space w s` 加入 | Visual 退出不等于仅取消当前项 |
| 语义重命名 | `Shift+F6`：更新符号及引用；多光标仅匹配文本 | 同左 |

## 文件树快捷键（agyIDE / VS Code / Zed）

以下按键在文件树获得焦点、且未输入文件名时生效。大写 `A` 表示 `Shift+A`。agyIDE 配置位于 `agy ide/<平台>/keyboards.jsonc`，VS Code 配置位于 `vscode/<平台>/keyboards.jsonc`，Zed 配置位于 `zed/<平台>/keymap.jsonc`。

| 操作 | 快捷键 |
| --- | --- |
| 上下移动光标（VS Code / Zed / macOS agy） | `j` / `k` |
| 折叠目录 / 跳到父级（VS Code / Zed / macOS agy） | `h` |
| 展开目录 / 打开文件（VS Code / Zed / macOS agy） | `l` |
| 新建文件 | `a` |
| 新建文件夹 | `A` |
| 移到回收站 | `d` |
| 完全删除 | `D`（`Shift+D`） |
| 重命名文件或文件夹 | `r` |
| 复制绝对路径 | macOS `Cmd+Shift+C` / Windows `Ctrl+Shift+C` |
| 复制相对路径 | `Alt+Shift+C`（macOS 为 `Option+Shift+C`，VS Code 和 macOS agy 的编辑区也可用） |
| 在系统文件管理器中显示 | `Alt+Shift+R` |
| 用默认应用打开（仅 Zed） | `Alt+Shift+S` |
| 返回中央编辑器（仅 Zed） | `Ctrl+L` |
| 调整文件树宽度（仅 Zed） | `Ctrl+Alt+H/L` |

删除使用各编辑器原有的确认设置；Zed 显式保留确认提示。agyIDE 的 `d` 仅在所选项目支持回收站时启用，不回退为完全删除。agyIDE 暂未配置“用系统默认应用打开”的等价命令。

Zed 文件树原有的 `%`（`Shift+5`）、`Shift+R`、`x`、`s` 和原复制相对路径组合键已解除；`d` 改为移到回收站。其他按键保持原样。

## Hop 风格单词跳转（agyIDE / Zed）

| 编辑器 | 快捷键（依次按） | 功能 | 取消 |
| --- | --- | --- | --- |
| agyIDE / Zed | `Space Space w` → 目标标签 | Normal 跳转到单词；Visual 扩展选区 | `Esc` |
