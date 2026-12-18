# 在 ~/.zshrc 末尾加载。Tab 走文件、路径和参数补全，灰字由右方向键接收。
if (( ${+widgets[fzf-completion]} )); then
  bindkey '^I' fzf-completion
else
  bindkey '^I' expand-or-complete
fi

bindkey $'\e[1;3D' emacs-backward-word
bindkey $'\e[1;3C' emacs-forward-word
bindkey $'\e\x7f' backward-kill-word
bindkey $'\e[1;9D' .backward-word
bindkey $'\e[1;9C' .forward-word
