# 在 PowerShell Profile 中点加载本文件，使用仓库中的 Starship 配置，并隐藏超时等 WARN 提示。
$env:STARSHIP_CONFIG = Join-Path (Split-Path -Parent $PSScriptRoot) 'starship/starship.toml'
$env:STARSHIP_LOG = 'error'

# VS Code 从非交互进程启动时可能继承 TERM=dumb，导致 Starship 停用。
if ($env:TERM_PROGRAM -eq 'vscode' -and $env:TERM -eq 'dumb' -and -not [Console]::IsOutputRedirected) {
    $env:TERM = 'xterm-256color'
}

# 沿用本机 Starship 安装路径；已在 PATH 中时无需重复添加。
if (-not (Get-Command starship -ErrorAction SilentlyContinue)) {
    $env:Path += ';C:\Program Files\starship\bin'
}

Invoke-Expression (& { (starship init powershell | Out-String) })

. (Join-Path $PSScriptRoot 'psreadline.ps1')
