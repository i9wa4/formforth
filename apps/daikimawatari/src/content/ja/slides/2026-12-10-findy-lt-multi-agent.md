---
title: "自分の開発力を環境に依存させないために、マルチエージェント基盤を作った"
description: "[登壇資料] ファインディ感謝祭2026 LT"
publishedAt: "2026-12-10"
draft: false
author: "Mawatari Daiki"
theme: default
addons:
  - ../_chrome
footer: "[2026-12-10 ファインディ感謝祭2026 - connpass](https://findy.connpass.com/event/412829/)"
titleTemplate: '%s | Daiki Mawatari'
colorSchema: light
routerMode: hash
htmlAttrs:
  lang: ja
  data-link-theme: simple
---

# 自分の開発力を環境に依存させないために、マルチエージェント基盤を作った

**基盤は tmux と Markdown と CLI だけ**

Mawatari Daiki

2026-12-10 ファインディ感謝祭2026

---

## 昨日、この手元で起きたこと

**2026-12-08 の1日（JST）**

|                              |                      |
| ---------------------------- | -------------------- |
| AIどうしのメール             | **4,617通**          |
| 人間の判断                   | **143件**            |
| 公開リポジトリでマージされたPR | **81件**（6リポジトリ） |
| 閉じた issue                 | **25件**             |
| 動いていたAIの役             | **23ペイン**（6チーム・3階層、2026-12-09 朝の時点） |

夜20時から朝までに 3,558通。やることがなくなった4〜6時は 0通

人間が話したのは窓口だけ。返事は「A」「C」くらい

---

## 人間は窓口と話すだけ。チームは階層で率いる

**3階層・6チーム・23ペイン。上の階層は下の階層の統括役とだけ話す**

```mermaid {class: 'deck-figure'}
%%{init: {"flowchart": {"wrappingWidth": 600, "padding": 6}}}%%
flowchart TD
    H(["人間：「A」「C」と返す"]) <--> ROOT["<b>統括チーム</b><br/>messenger（窓口） / coordinator（全体）"]
    ROOT <--> MID["<b>中間チーム</b><br/>coordinator（リポジトリ群） / builder<br/>review-lead / review-peer / approver"]
    MID <--> REPO["<b>リポジトリのチーム ×4</b><br/>coordinator / builder / builder-alt / approver"]
    classDef human fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef root fill:#dbeafe,stroke:#1d4ed8,stroke-width:3px,color:#172554
    classDef mid fill:#ede9fe,stroke:#7c3aed,color:#4c1d95
    classDef repo fill:#dcfce7,stroke:#16a34a,color:#14532d
    class H human
    class ROOT root
    class MID mid
    class REPO repo
```

---

## なぜ分ける？ なぜ道具に頼らない？

**文脈には上限がある**

- 1つのチャットに全部任せると、あふれる
- だから役ごとに小さな文脈を持たせ、必要なことだけメールで渡す

**特別な道具は、入れられない場所では止まる**

- 似た道具は増えている。どれもよくできている
- だから基盤は tmux と Markdown と CLI だけで作る

---

## しくみ：メールと記録だけ

| 部品     | 責務                     |
| -------- | ------------------------ |
| tmux     | AIエージェントの作業場所 |
| Markdown | メールと設定ファイル     |
| CLI      | 送る・受け取る・返事する |

- 送ると、相手の受信箱にファイルが1つ。受け取る側はそのIDに返事する
- モデルのAPIも常駐プロセスも使わない。各ペインのAIは差し替えられる
- 人間の判断は原文で記録。会話があふれても、記録からそのまま続く

---

## GitHub まわり：人間は issue と PR を見て「A」と返すだけ

```mermaid {class: 'deck-figure'}
%%{init: {"flowchart": {"wrappingWidth": 150, "padding": 6}}}%%
flowchart LR
    I["issue"] --> T["チーム<br/>Draft PR<br/>→ CI"]
    I -.->|"橋"| T
    T --> R{"見た目が<br/>変わる？"}
    R -->|"なし"| MG["マージ<br/>→ 本番確認"]
    R -->|"あり：人間「A」"| MG
```

実線はいまある流れ。点線は計画中

- 人もAIも、同じ issue・PR を見る。どこでも、どのAIでも使える
- 次（計画中）：issue のコメントとメールをつなぐ橋。外出先でも、音声の対話でも、チームを率いる（方向）

---

## 認知負荷は下がり、タスクは回り続ける

**基盤は tmux と Markdown と CLI。それだけで回る**

- AIは差し替える。基盤と記録は手元に残る
- 人間は窓口と話すだけ。PCの中の社長
