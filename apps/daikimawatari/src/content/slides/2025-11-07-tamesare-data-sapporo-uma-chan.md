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

[画像: Vim](https://www.vim.org/) ([元画像](https://img.shields.io/badge/Vim-019733.svg?logo=vim&logoColor=white)) [画像: Neovim](https://neovim.io/) ([元画像](https://img.shields.io/badge/Neovim-57A143.svg?logo=neovim&logoColor=white)) [画像: tmux](https://github.com/tmux/tmux) ([元画像](https://img.shields.io/badge/tmux-1BB91F.svg?logo=tmux&logoColor=white)) [画像: Alacritty](https://alacritty.org/) ([元画像](https://img.shields.io/badge/Alacritty-F46D01.svg?logo=alacritty&logoColor=white))



[画像: GitHub](https://github.com/i9wa4) ([元画像](https://img.shields.io/badge/@i9wa4-181717.svg?logo=github&logoColor=white)) [画像: X](https://x.com/i9wa4_) ([元画像](https://img.shields.io/badge/@i9wa4__-000000.svg?logo=x&logoColor=white)) [画像: Website](https://i9wa4.github.io) ([元画像](https://img.shields.io/badge/🔗_i9wa4.github.io-4285F4.svg?logoColor=white))




---

## 2. 入社時のAWS機械学習環境


---

### 2.1. 入社時のAWS機械学習環境: ECS中心の構成



[画像: Aws Ml Architecture image](https://i9wa4.github.io/assets/2025-11-07-tamesare-data-sapporo-uma-chan/aws-ml-architecture.drawio.png)


---

### 2.2. 開発で感じた課題



[画像: Aws Ml Challenges image](https://i9wa4.github.io/assets/2025-11-07-tamesare-data-sapporo-uma-chan/aws-ml-challenges.drawio.png)


---

## 3. Databricksへの移行


---

### 3.1. 移行後: Databricks 環境の構成



[画像: Databricks Architecture image](https://i9wa4.github.io/assets/2025-11-07-tamesare-data-sapporo-uma-chan/databricks-architecture.drawio.png)


---

### 3.2. AWSサービスとの対応



[画像: Aws Databricks Mapping image](https://i9wa4.github.io/assets/2025-11-07-tamesare-data-sapporo-uma-chan/aws-databricks-mapping.drawio.png)


---

## 4. 導入効果


---

### 4.1. 開発サイクルの変化



[画像: Development Cycle Comparison image](https://i9wa4.github.io/assets/2025-11-07-tamesare-data-sapporo-uma-chan/development-cycle-comparison.drawio.png)


---

### 4.2. インターン生でもすぐ活躍



[画像: Intern Productivity image](https://i9wa4.github.io/assets/2025-11-07-tamesare-data-sapporo-uma-chan/intern-productivity.drawio.png)


---

### 4.3. 定量的な改善効果



[画像: Quantitative Improvement image](https://i9wa4.github.io/assets/2025-11-07-tamesare-data-sapporo-uma-chan/quantitative-improvement.drawio.png)


---

### 4.4. ほぼゼロコストで本番運用



[画像: Job Migration image](https://i9wa4.github.io/assets/2025-11-07-tamesare-data-sapporo-uma-chan/job-migration.drawio.png)


---

## 5. まとめ


---

### 5.1. Databricks on AWS では AWS の知見がそのまま活きる

- S3 / EC2 / IAM Role など、既存の AWS 知識が活用できる
- AWS 構成からの移行がスムーズ
- インフラは AWS のまま、開発体験が劇的に向上
  - AWS 分かる人が1人でもいれば大体何とかなる


---

### 5.2. 併せてこちらもご確認ください


[画像: Zenn Twitter Card image](https://zenn.dev/genda_jp/articles/724a597e8f18ff) ([元画像](https://i9wa4.github.io/assets/2025-11-07-tamesare-data-sapporo-uma-chan/zenn-twitter-card.jpeg))


**GENDAのデータサイエンティスト開発体験向上の取り組み紹介**

AWS ECSからDatabricksへの移行

[https://zenn.dev/genda_jp/articles/724a597e8f18ff](https://zenn.dev/genda_jp/articles/724a597e8f18ff)
