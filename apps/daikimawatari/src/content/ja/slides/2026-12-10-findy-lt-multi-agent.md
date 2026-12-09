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

```mermaid {scale: 0.36, class: 'deck-figure'}
flowchart TD
    H((人間)) <-->|"「A」「C」"| M
    M["messenger<br/>窓口"] <--> RC["coordinator<br/>全体の統括"]
    RC <--> OC
    subgraph mid["中間チーム"]
        OC["coordinator<br/>リポジトリ群の統括"] <--> OB["builder"]
        OC <--> OL["review-lead"]
        OL <--> OP["review-peer"]
        OC <--> OA["approver"]
    end
    OC <--> C1 & C2 & C3 & C4
    subgraph t1["リポジトリ1"]
        C1["coordinator"] <--> B1["builder"] & D1["builder-alt"] & A1["approver"]
    end
    subgraph t2["リポジトリ2"]
        C2["coordinator"] <--> B2["builder"] & D2["builder-alt"] & A2["approver"]
    end
    subgraph t3["リポジトリ3"]
        C3["coordinator"] <--> B3["builder"] & D3["builder-alt"] & A3["approver"]
    end
    subgraph t4["リポジトリ4"]
        C4["coordinator"] <--> B4["builder"] & D4["builder-alt"] & A4["approver"]
    end
    classDef human fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef interface fill:#dbeafe,stroke:#2563eb,color:#172554
    classDef orchestration fill:#ede9fe,stroke:#7c3aed,color:#4c1d95
    classDef implementation fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef review fill:#fce7f3,stroke:#db2777,color:#831843
    classDef approval fill:#ffedd5,stroke:#ea580c,color:#7c2d12
    class H human
    class M interface
    class RC,OC,C1,C2,C3,C4 orchestration
    class OB,B1,B2,B3,B4,D1,D2,D3,D4 implementation
    class OL,OP review
    class OA,A1,A2,A3,A4 approval
    style mid fill:#f8fafc,stroke:#94a3b8
    style t1 fill:#f8fafc,stroke:#94a3b8
    style t2 fill:#f8fafc,stroke:#94a3b8
    style t3 fill:#f8fafc,stroke:#94a3b8
    style t4 fill:#f8fafc,stroke:#94a3b8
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

```mermaid {scale: 0.37, class: 'deck-figure'}
flowchart LR
    H((人間)) -->|"「A」"| M["窓口"]
    M --> T["チーム<br/>統括 → 実装 → レビュー"]
    I["issue"] --> T
    T --> D["Draft PR"]
    D --> CI["CI"]
    CI -->|"緑"| R{"見た目が<br/>変わる？"}
    R -->|"変わらない"| MG["チームがマージ"]
    R -->|"変わる"| H
    H -->|"「A」"| MG
    MG --> L["本番の画面を確認"]
    L -->|"1行で報告"| M
    I -.->|"次：コメント"| B["橋（計画中）"]
    B -.->|"メール"| T
    T -.->|"返事"| B
    B -.->|"コメント"| I
    P["外出先のスマホ<br/>（コメントの新着通知）"] -.-> I
    classDef plan stroke-dasharray: 5 5
    class B,P plan
```

実線はいまある流れ。点線は計画中

- 人もAIも、同じ issue・PR を見る。どこでも、どのAIでも使える
- 次（計画中）：issue のコメントとメールをつなぐ橋。外出先でも、音声の対話でも、チームを率いる（方向）

---

## 認知負荷は下がり、タスクは回り続ける

**基盤は tmux と Markdown と CLI。それだけで回る**

- AIは差し替える。基盤と記録は手元に残る
- 人間は窓口と話すだけ。PCの中の社長
