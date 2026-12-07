# 在 ~/.zshrc 末尾加载，保留 Oh My Zsh 和 fzf 已经设置的补全。
bindkey $'\e[1;3C' emacs-forward-word
bindkey $'\e\x7f' backward-kill-word
bindkey $'\e[1;9D' .backward-word
bindkey $'\e[1;9C' .forward-word
