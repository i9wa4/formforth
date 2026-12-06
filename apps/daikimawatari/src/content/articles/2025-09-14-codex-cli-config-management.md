---
title: "Codex CLI の設定ファイルを dotfiles で管理する"
description: "Codex CLI の設定ファイルを dotfiles で管理する方法について説明します。"
publishedAt: "2025-09-14T21:55:32+09:00"
draft: false
categories:
  - "blog"
  - "tech-ai"
sourceUrl: "https://i9wa4.github.io/blog/2025-09-14-codex-cli-config-management.html"
sourcePath: "blog/2025-09-14-codex-cli-config-management.qmd"
sourceRevision: "91cdbb721267b656bfbf28474713757c80010ad0"
---

Codex CLI を使い始めたのですが dotfiles 使いにとっては辛い部分があり距離を置いてしまっていました。

今回力技で設定ファイルを dotfiles で管理する方法を思いついたので紹介します。

## 1. Codex CLI の設定ファイルについて

Codex CLI の設定ファイルは `~/.config/codex/config.toml` です。

内容は例えば以下のような感じです。

```toml
[projects."/Users/uma/ghq/github.com/i9wa4/dotfiles"]
trust_level = "trusted"
```

## 2. 問題点

`config.toml` にはフルパスが書かれるため複数のマシンで設定を管理するのが面倒です。

かつどのプロジェクトを信頼するかの設定もマシンごとに異なることが多いので `config.toml` をそのまま dotfiles で管理するのはイマイチと言えます。

## 3. 解決策

共通設定だけ dotfiles の管理対象とし、プロジェクト別の設定はスクリプトで生成してしまうというものです。

これで困ることはほとんどないでしょう！

### 3.1. config.toml の生成スクリプト

共通設定を `~/.config/codex/config.common.toml` に書いておき、プロジェクトごとの設定を自動生成して `config.toml` を生成させます。

※リポジトリを ghq で管理していることを前提としています。

**`~/.config/codex/generate_config.sh`**

```bash
#!/usr/bin/env bash
set -euo pipefail

GHQ_BASE="${HOME}"/ghq/github.com
COMMON="./config.common.toml"
OUTPUT="./config.toml"

cd "$(dirname "$0")"

# Copy common settings
cp -f "${COMMON}" "${OUTPUT}"

# Add project-specific settings
find "${GHQ_BASE}" -maxdepth 3 -type d -name ".git" 2>/dev/null \
  | sed 's|\.git$||' \
  | sort \
  | while read -r repo; do
    [[ -z ${repo} ]] && continue
    echo "
[projects.\"${repo}\"]
trust_level = \"trusted\""
  done >>"${OUTPUT}"

echo "Generated: ${OUTPUT}"
```

## 4. おわりに

dotfiles で管理しづらいから Codex CLI と距離を置いていたみなさん、これで今日から使えるようになりましたよ！
