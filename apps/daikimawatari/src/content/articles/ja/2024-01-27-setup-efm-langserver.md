---
title: "efm-langserver を Vim/Neovim で利用する"
description: "efm-langserver を Vim/Neovim で利用するための手順"
publishedAt: "2024-01-27T22:37:39+09:00"
draft: false
categories:
  - "blog"
  - "tech-vim"
sourceUrl: "https://i9wa4.github.io/blog/2024-01-27-setup-efm-langserver.html"
sourcePath: "blog/2024-01-27-setup-efm-langserver.qmd"
sourceRevision: "91cdbb721267b656bfbf28474713757c80010ad0"
---

最近 Vim と Neovim に efm-langserver を導入したので手順を説明していきます。

## 1. efm-langserver とは

mattn さんの記事を見るのが最良ですね。

[Big Sky :: Lint ツールを Language Server に対応させるコマンド efm-langserver 作った。](https://mattn.kaoriya.net/software/lang/go/20190205190203.htm)

> どんな言語であろうとも Lint ツールが grep と同様の形式で結果を出力してくれさえすれば Language Server にしてしまうコマンド

Linter をインストールした後 Vim/Neovim で Info や Error を画面内に表示させたいときに efm-langserver が活用できると思えばよいです。

## 2. efm-langserver のインストール

Ubuntu 22.04 (WSL2) でのインストール手順を記載しておきます。

Go 言語を [Go Wiki: Ubuntu - The Go Programming Language](https://go.dev/wiki/Ubuntu) に従ってインストールします。

```bash
sudo add-apt-repository -y ppa:longsleep/golang-backports
sudo apt update
sudo apt install -y golang-go
```

efm-langserver を [GitHub - mattn/efm-langserver: General purpose Language Server](https://github.com/mattn/efm-langserver#installation) に従ってインストールします。

```bash
go install github.com/mattn/efm-langserver@latest
```

`~/.profile` などに以下を追記して PATH を通しておきます。

```bash
export PATH="${HOME}"/go/bin:"${PATH}"
```

## 3. config.yaml の作成

efm-langserver 用設定ファイル `$XDG_CONFIG_HOME/efm-langserver/config.yaml` に必要な設定を記述していきます。

[README](https://github.com/mattn/efm-langserver#example-for-configyaml) を参考に shellcheck を使うための設定のみ抽出したものが以下です。

```yaml
version: 2
root-markers:
  - .git/
lint-debounce: 1s

tools:
  sh-shellcheck: &sh-shellcheck
    lint-command: 'shellcheck -f gcc -x'
    lint-source: 'shellcheck'
    lint-formats:
      - '%f:%l:%c: %trror: %m'
      - '%f:%l:%c: %tarning: %m'
      - '%f:%l:%c: %tote: %m'

languages:
  sh:
    - <<: *sh-shellcheck
```

## 4. Vim の設定

プラグインマネージャー [dein.vim](https://github.com/Shougo/dein.vim) や [dpp.vim](https://github.com/Shougo/dpp.vim) などで採用されている TOML ファイルでのプラグイン設定箇所を抽出しました。遅延起動設定はお好みで。

```toml
[[plugins]]
repo = 'prabirshrestha/vim-lsp'
on_event = ['VimEnter']

[[plugins]]
repo = 'mattn/vim-lsp-settings'
on_source = ['vim-lsp']
hook_source = '''
let g:lsp_auto_enable = 1
let g:lsp_log_file = ''
let g:lsp_settings = {
  \   'efm-langserver': {
  \     'disabled': v:false,
  \     'allowlist': ['sh'],
  \   }
  \ }
'''
```

## 5. Neovim の設定

Vim 同様に TOML ファイルの記述を抽出しました。こちらも遅延起動設定はお好みで。

```toml
[[plugins]]
repo = 'neovim/nvim-lspconfig'
on_event = ['VimEnter']
lua_source = '''
local lspconfig = require('lspconfig')
lspconfig.efm.setup{}
'''
```

## 6. 感想

Linter をインストールできていれば出力形式を見て自力で Language Server として組み込める……素晴らしいですね！

Linter は手動でインストールして設定ファイルを管理しておくのが結局一番分かりやすいなと実感しているのですが、その状態で簡単に Vim/Neovim に反映できる efm-langserver はかなり有り難いです。

原文: <https://i9wa4.github.io/blog/2024-01-27-setup-efm-langserver.html>
