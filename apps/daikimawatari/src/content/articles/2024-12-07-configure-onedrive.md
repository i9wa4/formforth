---
title: "事故らない OneDrive 設定変更手順"
description: "OneDrive の設定変更手順をまとめました。デスクトップやドキュメントの同期を避けたい場合に役立つ内容です。"
publishedAt: "2024-12-07T15:30:24+09:00"
draft: false
categories:
  - "blog"
  - "tech-others"
sourceUrl: "https://i9wa4.github.io/blog/2024-12-07-configure-onedrive.html"
sourcePath: "blog/2024-12-07-configure-onedrive.qmd"
sourceRevision: "91cdbb721267b656bfbf28474713757c80010ad0"
---

## 1. はじめに

OneDrive でありがちな勝手にデスクトップのファイルが同期されている状況の回避策をポストしたところ反響がまあまあありました。

<https://x.com/i9wa4_/status/1864940454409834645>

意外と OneDrive って難しいのでこういった手順は需要があると分かり記事に残しておこうと思います。

業務用PCが Windows ではなく Mac になってしまい詳細手順をスクショ付きで書けないので日和って個人ブログに書きます。

## 2. 想定するユースケース

同期対象を「デスクトップ」や「ドキュメント」そのものではなく、明示的に作成したフォルダだけとしたい場合です。

## 3. 事故らない OneDrive セットアップ手順

1. 全フォルダを OneDrive の同期対象から外す
1. 同期対象から外した「デスクトップ」や「ドキュメント」はこの時点では OneDrive フォルダ配下に置かれているので右クリックして「プロパティ→場所→標準に戻す」で元の場所 (`%USERPROFILE%` 直下) に戻す
1. 明示的にバックアップ対象としたいフォルダを OneDrive の同期対象に設定する
1. ブラウザで OneDrive にアクセスして不要なデータを削除する
1. OneDrive の同期を再開する

## 4. おわりに

OneDrive の操作手順を詳細に書けず心苦しいのですが、きっと何とかなるはず。信じてます。
