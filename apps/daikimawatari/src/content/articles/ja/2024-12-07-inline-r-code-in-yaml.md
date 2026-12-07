---
title: "Quarto の YAML ヘッダにコードを埋め込みたい"
description: "Quarto の YAML ヘッダにコードを埋め込む方法についてのメモです。GitHub Actions で生成した値を埋め込むことができます。"
publishedAt: "2024-12-07T15:30:24+09:00"
draft: false
categories:
  - "blog"
  - "tech-others"
sourceUrl: "https://i9wa4.github.io/blog/2024-12-07-inline-r-code-in-yaml.html"
sourcePath: "blog/2024-12-07-inline-r-code-in-yaml.qmd"
sourceRevision: "91cdbb721267b656bfbf28474713757c80010ad0"
---

R Markdown では実現できてるんですが Quarto ではまだダメなんですねぇ。

[Inline R code in YAML · quarto-dev/quarto-cli · Discussion #606](https://github.com/quarto-dev/quarto-cli/discussions/606)

変数対応していてそちらは上手く動いてくれました！

<https://github.com/quarto-dev/quarto-cli/discussions/606#discussioncomment-8351008>

ということは GitHub Actions 内で生成できる値を Quarto で作ったページに埋め込むことができますね。

Quarto 向けの Publish Workflow も対応させたいので PR 作りたいです。
