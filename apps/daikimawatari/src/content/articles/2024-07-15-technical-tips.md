---
title: "技術系 Tips まとめ"
description: "たまに使うけど忘れてしまうような技術系の小ネタ (コマンド・設定) まとめ記事です"
publishedAt: "2024-07-15T16:15:11+09:00"
draft: false
categories:
  - "blog"
  - "tech-others"
sourceUrl: "https://i9wa4.github.io/blog/2024-07-15-technical-tips.html"
sourcePath: "blog/2024-07-15-technical-tips.qmd"
sourceRevision: "91cdbb721267b656bfbf28474713757c80010ad0"
---

たまに使うけど忘れてしまうような技術系の小ネタ (コマンド・設定) まとめ記事です。

分量が増えてきた分野は別記事に切り出すかもしれません。

## 1. Git

```bash
# よく使うコマンド
git add -n .
git log --graph
git diff --name-only HEAD HEAD~2
git diff ID1 ID2 filename
git difftool ID1 ID2
git show ID

git reflog
git rebase

# リモートリポジトリ作成
git init --bare --shared
git remote add origin url
git clone url
```

## 2. PostgreSQL

```bash
# 起動～データベースへのアクセス
pg_ctl restart
psql -U postgres -d db_name

pg_ctl restart
psql -U postgres
CREATE DATABASE db_name;
\c db_name
CREATE SCHEMA sc_name;
```

## 3. Google Cloud CLI (gcloud CLI)

```bash
# keyfile 登録からテーブル確認まで
gcloud auth activate-service-account --key-file ***.json
gcloud auth list
gcloud set account ***
bq --project_id=aaaaa ls
bq --project_id=aaaaa ls dataset_name
bq --project_id=aaaaa show dataset_name.table_name
bq --project_id=aaaaa head --max_rows 5 dataset_name.table_name
```

```bash
# ログイン
gcloud auth login
```

## 4. Excel

### 4.1. Excel VBA

- アドイン追加先
  - `%USERPROFILE%\AppData\Roaming\Microsoft\AddIns`

### 4.2. Excel 関数

- シート名を記載したセルB2を利用したハイパーリンク作成
  - `=HYPERLINK("#'"&B2&"'!$A$1",B2)`

## 5. Word

### 5.1. Normal.dotm 作成

1. `%APPDATA%\Microsoft\Templates\Normal.dotm` 削除
1. デザインを作成し既定に設定する
   - テーマ設定
     - 見出し: 游ゴシック Arial
     - 本文: 游ゴシック Medium Arial
   - アウトライン --> 新しいアウトラインの定義 --> オプション --> レベルと対応付ける見出しスタイル
