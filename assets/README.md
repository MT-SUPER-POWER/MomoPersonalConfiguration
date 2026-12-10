# 资源

集中保存本仓库配置所需的共享资源和应用专用资源。

## 跨平台中文字体

[Noto Serif SC Regular 2.003](fonts/noto-serif-sc/NotoSerifSC-Regular.otf) 用于在缺少新宋体（`NSimSun`）的系统上显示编辑区中文。版权归 Adobe 所有（© 2017–2024）。文件来自 [Noto CJK 官方发布](https://github.com/notofonts/noto-cjk/releases/tag/Serif2.003)，随附 [SIL Open Font License 1.1](fonts/noto-serif-sc/OFL.txt)。

Windows 上右键字体文件并选择「安装」。macOS 上双击文件，通过「字体册」安装。安装后重启编辑器，并按对应系统的配置说明同步设置。Antigravity IDE、VS Code、Zed 和 Typora 通过系统字体名 `Noto Serif SC` 使用它。

## Typora 字体

`typora/fonts/` 保存 Anthropic Serif、Sans 和 Mono 的原始 TTF，用于在系统中安装字体。这三份本地字体文件由 Git 忽略。

安装完成后，Typora 主题通过系统字体名称读取字体。主题和同步方式见 [Typora 说明](../typora/README.md)。
