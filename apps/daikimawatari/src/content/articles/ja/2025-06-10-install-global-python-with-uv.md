---
title: "uv で Python のグローバルインストールを行う"
description: "uv を使って Python のグローバルインストールを行う"
publishedAt: "2025-06-10T14:37:57+09:00"
draft: false
categories:
  - "blog"
  - "tech-others"
sourceUrl: "https://i9wa4.github.io/blog/2025-06-10-install-global-python-with-uv.html"
sourcePath: "blog/2025-06-10-install-global-python-with-uv.qmd"
sourceRevision: "91cdbb721267b656bfbf28474713757c80010ad0"
---

## 1. はじめに

Python 環境管理に uv を使い始めて以来 pyenv が不要になりアンインストールしたのですが、スポット的に Python のグローバルインストールが必要になったので uv での手順をメモしておきます。

## 2. 手順

[Python versions | uv](https://docs.astral.sh/uv/concepts/python-versions/#installing-python-executables)

```bash
uv python install 3.12 --default --preview
```
