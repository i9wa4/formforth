---
title: "GENDA の機械学習環境を AWS から Databricks に移行してみた"
description: "[登壇資料] 2025-11-07 試されDATA SAPPORO #1"
publishedAt: "2025-11-07"
draft: false
categories: ["slides", "genda"]
author: "uma-chan"
sourceUrl: "https://i9wa4.github.io/slides/2025-11-07-tamesare-data-sapporo-uma-chan.html"
sourcePath: "slides/2025-11-07-tamesare-data-sapporo-uma-chan.qmd"
sourceRevision: "91cdbb721267b656bfbf28474713757c80010ad0"
theme: default
titleTemplate: '%s | Daiki Mawatari'
colorSchema: light
routerMode: hash
htmlAttrs:
  lang: ja
---

# GENDA の機械学習環境を AWS から Databricks に移行してみた

uma-chan · 2025-11-07

Databricks on AWS はいいぞ

[2025-11-07 試されDATA SAPPORO #1](https://tamesaredatahokkaido.connpass.com/event/369741/)

---

## 1. はじめに


---

### 1.1. 自己紹介



uma-chan (馬渡 大樹 / Mawatari Daiki)



|                              |                                    |
| ---------------------------- | ---------------------------------- |
| Data Engineer/MLOps Engineer | [株式会社GENDA](https://genda.jp/) |





好きなものたち

[<img src="https://img.shields.io/badge/Vim-019733.svg?logo=vim&logoColor=white" alt="Vim" style="height:1.5em;vertical-align:middle;display:inline">](https://www.vim.org/) [<img src="https://img.shields.io/badge/Neovim-57A143.svg?logo=neovim&logoColor=white" alt="Neovim" style="height:1.5em;vertical-align:middle;display:inline">](https://neovim.io/) [<img src="https://img.shields.io/badge/tmux-1BB91F.svg?logo=tmux&logoColor=white" alt="tmux" style="height:1.5em;vertical-align:middle;display:inline">](https://github.com/tmux/tmux) [<img src="https://img.shields.io/badge/Alacritty-F46D01.svg?logo=alacritty&logoColor=white" alt="Alacritty" style="height:1.5em;vertical-align:middle;display:inline">](https://alacritty.org/)



[<img src="https://img.shields.io/badge/@i9wa4-181717.svg?logo=github&logoColor=white" alt="GitHub" style="height:1.5em;vertical-align:middle;display:inline">](https://github.com/i9wa4) [<img src="https://img.shields.io/badge/@i9wa4__-000000.svg?logo=x&logoColor=white" alt="X" style="height:1.5em;vertical-align:middle;display:inline">](https://x.com/i9wa4_) [<img src="https://img.shields.io/badge/🔗_i9wa4.github.io-4285F4.svg?logoColor=white" alt="Website" style="height:1.5em;vertical-align:middle;display:inline">](https://i9wa4.github.io)




---

## 2. 入社時のAWS機械学習環境


---

### 2.1. 入社時のAWS機械学習環境: ECS中心の構成



<figure style="margin:0"><img src="./assets/2025-11-07-tamesare-data-sapporo-uma-chan/aws-ml-architecture.drawio.png" alt="Aws Ml Architecture image"><figcaption style="font-size:0.7em;color:#666;text-align:left">Aws Ml Architecture image</figcaption></figure>


---

### 2.2. 開発で感じた課題



<figure style="margin:0"><img src="./assets/2025-11-07-tamesare-data-sapporo-uma-chan/aws-ml-challenges.drawio.png" alt="Aws Ml Challenges image"><figcaption style="font-size:0.7em;color:#666;text-align:left">Aws Ml Challenges image</figcaption></figure>


---

## 3. Databricksへの移行


---

### 3.1. 移行後: Databricks 環境の構成



<figure style="margin:0"><img src="./assets/2025-11-07-tamesare-data-sapporo-uma-chan/databricks-architecture.drawio.png" alt="Databricks Architecture image"><figcaption style="font-size:0.7em;color:#666;text-align:left">Databricks Architecture image</figcaption></figure>


---

### 3.2. AWSサービスとの対応



<figure style="margin:0"><img src="./assets/2025-11-07-tamesare-data-sapporo-uma-chan/aws-databricks-mapping.drawio.png" alt="Aws Databricks Mapping image"><figcaption style="font-size:0.7em;color:#666;text-align:left">Aws Databricks Mapping image</figcaption></figure>


---

## 4. 導入効果


---

### 4.1. 開発サイクルの変化



<figure style="margin:0"><img src="./assets/2025-11-07-tamesare-data-sapporo-uma-chan/development-cycle-comparison.drawio.png" alt="Development Cycle Comparison image"><figcaption style="font-size:0.7em;color:#666;text-align:left">Development Cycle Comparison image</figcaption></figure>


---

### 4.2. インターン生でもすぐ活躍



<figure style="margin:0"><img src="./assets/2025-11-07-tamesare-data-sapporo-uma-chan/intern-productivity.drawio.png" alt="Intern Productivity image"><figcaption style="font-size:0.7em;color:#666;text-align:left">Intern Productivity image</figcaption></figure>


---

### 4.3. 定量的な改善効果



<figure style="margin:0"><img src="./assets/2025-11-07-tamesare-data-sapporo-uma-chan/quantitative-improvement.drawio.png" alt="Quantitative Improvement image"><figcaption style="font-size:0.7em;color:#666;text-align:left">Quantitative Improvement image</figcaption></figure>


---

### 4.4. ほぼゼロコストで本番運用



<figure style="margin:0"><img src="./assets/2025-11-07-tamesare-data-sapporo-uma-chan/job-migration.drawio.png" alt="Job Migration image"><figcaption style="font-size:0.7em;color:#666;text-align:left">Job Migration image</figcaption></figure>


---

## 5. まとめ


---

### 5.1. Databricks on AWS では AWS の知見がそのまま活きる

- S3 / EC2 / IAM Role など、既存の AWS 知識が活用できる
- AWS 構成からの移行がスムーズ
- インフラは AWS のまま、開発体験が劇的に向上
  - AWS 分かる人が1人でもいれば大体何とかなる


---
zoom: 0.89
---

### 5.2. 併せてこちらもご確認ください


<figure style="margin:0"><a href="https://zenn.dev/genda_jp/articles/724a597e8f18ff"><img src="./assets/2025-11-07-tamesare-data-sapporo-uma-chan/zenn-twitter-card.jpeg" alt="Zenn Twitter Card image" style="max-height:400px;width:auto"></a><figcaption style="font-size:0.7em;color:#666;text-align:left">Zenn Twitter Card image</figcaption></figure>


**GENDAのデータサイエンティスト開発体験向上の取り組み紹介**

AWS ECSからDatabricksへの移行

[https://zenn.dev/genda_jp/articles/724a597e8f18ff](https://zenn.dev/genda_jp/articles/724a597e8f18ff)
