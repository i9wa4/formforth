---
title: "Bash/Zsh でコマンドをエディタで編集する"
description: "Bash/Zsh で入力中のコマンドをエディタで編集して実行する方法について書いています"
publishedAt: "2025-05-10T14:51:17+09:00"
draft: false
categories:
  - "blog"
  - "tech-others"
sourceUrl: "https://i9wa4.github.io/blog/2025-05-10-bash-zsh-edit-and-execute-command.html"
sourcePath: "blog/2025-05-10-bash-zsh-edit-and-execute-command.qmd"
sourceRevision: "91cdbb721267b656bfbf28474713757c80010ad0"
---

## 1. はじめに

Bash/Zsh で入力中のコマンドの編集にエディタが使えるという便利機能の話です。名前がパッと出てこないのでメモ代わりに記事にしておきます。

## 2. Bash

`C-x C-e` で `$VISUAL` で指定したエディタが開きます。

[bash で入力中のコマンドをエディタで編集して実行するショートカットキー #Bash - Qiita](https://qiita.com/oirik/items/1253a12d7f4b88c4ffe0)

## 3. Zsh

Bash と同等の機能を実現させるには以下のように設定します。

**`~/.zshrc`**

```zsh
autoload -Uz edit-command-line
zle -N edit-command-line
bindkey '^x^e' edit-command-line
```

## 4. おわりに

**edit-and-execute-command** あるいは **edit-command-line** と呼ばれる機能であると覚えましょう！
