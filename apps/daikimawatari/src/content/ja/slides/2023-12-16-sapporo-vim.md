---
title: "Sapporo.vim 自己紹介"
description: "2023-12-16 Sapporo.vim 自己紹介"
publishedAt: "2023-12-16"
draft: false
tags: ["vim-jp"]
theme: default
addons:
  - ../_chrome
footer: "https://connpass.com/event/302060/"
logo: hhkb3
titleTemplate: '%s | Daiki Mawatari'
colorSchema: light
routerMode: hash
htmlAttrs:
  lang: ja
  data-link-theme: white
---

# Sapporo.vim 自己紹介

i9wa4

2023-12-16

---

## 1. 自己紹介

- **[HN]** i9wa4 (いくわよ)
- **[札幌在住歴]** 9年
- **[仕事]** 直近1.5年は AWS データ分析基盤業務 (MLOps)
- **[最近の Vim 活]**
  - Linter 利用構成変更 "mason.nvim + null-ls.nvim" -> "makeprg"
  - Markdown Formatter (Denops プラグイン) 作成

---

## 2. 本日のタスク

1. dein.vim -> dpp.vim 移行
1. Vim の LSP 環境整備
1. efm-langserver 導入
1. vital.vim の中身チェック
1. ddu.vim 導入
1. fish 導入

---

## 3. 本日の成果

> dein.vim -> dpp.vim 移行

- 遅延なしプラグインの起動までできた
- このあとは遅延起動プラグイン対応のために設定ファイル (TypeScript) を書きたい
