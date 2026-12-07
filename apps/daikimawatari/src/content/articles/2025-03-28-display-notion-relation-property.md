---
title: "Notion データベースでリレーション元のプロパティを表示する (2025年3月28日時点)"
description: "Notion データベースでリレーションプロパティ (列) にリレーション元のプロパティも併せて表示させる方法を紹介します"
publishedAt: "2025-03-23T12:00:00+09:00"
draft: false
categories:
  - "blog"
  - "tech-others"
sourceUrl: "https://i9wa4.github.io/blog/2025-03-28-display-notion-relation-property.html"
sourcePath: "blog/2025-03-28-display-notion-relation-property.qmd"
sourceRevision: "91cdbb721267b656bfbf28474713757c80010ad0"
---

## 1. はじめに

下図のように Notion データベースでリレーションプロパティ (列) にはリレーション元のプロパティも併せて表示させると便利ですよね。

![リレーションプロパティの表示設定成功例](/articles/assets/2025-03-28-display-notion-relation-property/goal.png)

タイトル記載日時点で公式ドキュメントに記載された通りに設定ができなかったので手順を共有します。

一応以下が公式ドキュメントです。

<https://www.notion.com/ja/help/relations-and-rollups#リレーションの表示オプション>

## 2. リレーションプロパティの表示設定

最も混乱しづらいであろう手順を以下に示します。

### 2.1. 利用するデータベースの説明

#### 2.1.1. item_master

リレーション元として利用します。

![Item Master image](/articles/assets/2025-03-28-display-notion-relation-property/item_master.png)

#### 2.1.2. transaction_a

item_master をプロパティに追加させたいデータベースです。

![Transaction A image](/articles/assets/2025-03-28-display-notion-relation-property/transaction_a.png)

### 2.2. リレーションプロパティの追加

データベース全体の設定を行うのではなく、1アイテムを編集→全体適用でいきます。

1. transaction_a の1アイテムをサイドピークで開く
1. 右上の「…」→「レイアウトをカスタマイズ」とクリックする
    ![01 Customize Layout image](/articles/assets/2025-03-28-display-notion-relation-property/01-customize-layout.png)
1. 「＋」をクリックする
    ![02 Click Plus image](/articles/assets/2025-03-28-display-notion-relation-property/02-click-plus.png)
1. リレーションプロパティを選択する
    ![03 Add Relation image](/articles/assets/2025-03-28-display-notion-relation-property/03-add-relation.png)
1. リレーション元として item_master を選択する
    ![04 Add Item Master image](/articles/assets/2025-03-28-display-notion-relation-property/04-add-item-master.png)
1. リレーションを追加する
    ![05 Add Relation image](/articles/assets/2025-03-28-display-notion-relation-property/05-add-relation.png)
1. すべてのページに適用する
    ![06 Apply image](/articles/assets/2025-03-28-display-notion-relation-property/06-apply.png)
1. リレーションプロパティの「…」から表示させたいプロパティを選択する
    ![07 Set Property image](/articles/assets/2025-03-28-display-notion-relation-property/07-set-property.png)
1. 完了
    ![Goal image](/articles/assets/2025-03-28-display-notion-relation-property/goal.png)
