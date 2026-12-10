# 由 PowerShell 7 Profile 加载，使用 PSReadLine 的历史预测与行编辑。
if (-not (Get-Module PSReadLine | Where-Object Version -GE ([version]'2.2.0'))) {
    return
}

if ((Get-PSReadLineOption).PredictionSource -eq 'None' -and $Host.UI.SupportsVirtualTerminal) {
    Set-PSReadLineOption -PredictionSource History
}
Set-PSReadLineOption -PredictionViewStyle InlineView

Set-PSReadLineKeyHandler -Chord 'Alt+RightArrow' -Function AcceptNextSuggestionWord
Set-PSReadLineKeyHandler -Chord 'Ctrl+Backspace' -Function BackwardDeleteWord
Set-PSReadLineKeyHandler -Chord 'Ctrl+LeftArrow' -Function BackwardWord
Set-PSReadLineKeyHandler -Chord 'Ctrl+RightArrow' -Function NextWord
