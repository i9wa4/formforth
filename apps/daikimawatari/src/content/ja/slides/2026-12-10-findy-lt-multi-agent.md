---
title: "自分の開発力を環境に依存させないためにマルチエージェント基盤を作った"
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

# 自分の開発力を<br>環境に依存させないために<br>マルチエージェント基盤を<br>作った

**基盤は tmux と Markdown と CLI だけ**

Mawatari Daiki

2026-12-10 ファインディ感謝祭2026

---
layout: two-cols-header
layoutClass: "gap-x-8"
class: min-w-0 break-words
---

## uma-chan | Daiki Mawatari

::left::

- データエンジニア
- ターミナルにすべてを集約してAIに仕事をさせる
- 趣味：
  - dotfiles
  - Vim・Neovim
  - Nix

::right::

<figure style="margin:0"><img src="../assets/common/icon_hhkb3.png" alt="X: @i9wa4_ | GitHub: @i9wa4"><figcaption style="font-size:0.7em;text-align:left">X: <a href="https://x.com/i9wa4_">@i9wa4_</a> | GitHub: <a href="https://github.com/i9wa4">@i9wa4</a></figcaption></figure>

---

## 昨日この手元で起きたこと

**2026-12-08 の1日（JST）**

|                              |                      |
| ---------------------------- | -------------------- |
| AIどうしのメール             | **4,617通**          |
| 人間の判断                   | **143件**            |
| 公開リポジトリでマージされたPR | **81件**（6リポジトリ） |
| 閉じた issue                 | **25件**             |
| 動いていたAIの役             | **23ペイン**（2026-12-09 朝の時点で6チーム・3階層） |

**AIどうしのメール 4,617通 → 人間の判断 143件（約32通に1件）**

<style>
.slidev-layout table td { padding-top: 4px; padding-bottom: 4px; }
</style>

夜20時から朝までに 3,558通。やることがなくなった4〜6時は 0通

人間が話したのは窓口だけ。チームが出す選択肢から選ぶ

---

## 窓口の下で23のAIが動いている

<div class="org" role="img" aria-label="人間が窓口と話してその下で6チーム23のAIが動いている図">
<div class="top-row">
<div class="human">人間</div>
<div class="arrow">⇄</div>
<div class="frame blue">
<div class="lbl">統括</div>
<div class="boxes"><div class="win">窓口</div><i class="mb co"></i></div>
</div>
</div>
<div class="vlink"></div>
<div class="frame purple">
<div class="lbl">owner ごと</div>
<div class="boxes"><i class="mb co"></i><i class="mb bu"></i><i class="mb rv"></i><i class="mb rv"></i><i class="mb ap"></i></div>
</div>
<div class="vlink"></div>
<div class="repos-lbl">リポジトリごと ×4</div>
<div class="repos">
<div class="frame green"><div class="boxes"><i class="mb co"></i><i class="mb bu"></i><i class="mb bu"></i><i class="mb ap"></i></div></div>
<div class="frame green"><div class="boxes"><i class="mb co"></i><i class="mb bu"></i><i class="mb bu"></i><i class="mb ap"></i></div></div>
<div class="frame green"><div class="boxes"><i class="mb co"></i><i class="mb bu"></i><i class="mb bu"></i><i class="mb ap"></i></div></div>
<div class="frame green"><div class="boxes"><i class="mb co"></i><i class="mb bu"></i><i class="mb bu"></i><i class="mb ap"></i></div></div>
</div>
</div>

<style>
.org { display: flex; flex-direction: column; align-items: center; gap: 0; margin-top: 22px; }
.org .top-row { display: flex; align-items: center; gap: 14px; }
.org .human { display: flex; align-items: center; justify-content: center; width: 92px; height: 92px; border-radius: 50%; background: #fef3c7; border: 2px solid #d97706; color: #78350f; font-size: 18px; font-weight: 600; }
.org .arrow { font-size: 26px; color: #334155; line-height: 1; }
.org .frame { border-radius: 8px; padding: 6px 14px 12px; border: 2px solid; }
.org .frame.blue { background: #eff6ff; border-color: #1d4ed8; border-width: 3px; }
.org .frame.purple { background: #f5f3ff; border-color: #7c3aed; }
.org .frame.green { background: #f0fdf4; border-color: #16a34a; padding: 14px 12px; }
.org .lbl { font-size: 15px; font-weight: 600; color: #334155; margin-bottom: 6px; }
.org .boxes { display: flex; gap: 8px; align-items: center; }
.org .mb { display: block; width: 38px; height: 38px; border-radius: 5px; }
.org .win { display: flex; align-items: center; justify-content: center; width: 84px; height: 44px; border-radius: 6px; background: #2563eb; color: #fff; font-size: 17px; font-weight: 600; }
.org .co { background: #8b5cf6; }
.org .bu { background: #4ade80; }
.org .rv { background: #f472b6; }
.org .ap { background: #fb923c; }
.org .vlink { width: 3px; height: 26px; background: #475569; }
.org .repos-lbl { font-size: 15px; font-weight: 600; color: #334155; margin-bottom: 6px; }
.org .repos { display: flex; gap: 14px; }
</style>

---

## なぜ分ける？ コンテキストには上限があるから

**役割ごとのコンテキストを渡す**

- 全部を1つのエージェントに任せると、コンテキストも判断も重くなる
- 役割を分けると、各エージェントは狭い範囲に集中できる
- 分けるのは並列化のためだけでなく責務を分けるため
- 会話とチェックリストは Markdown に出す。AIを差し替えても続けられる
- 人間が持つコンテキストは窓口とのやりとりに絞れる

---

## しくみ：入力するコンテキストをそろえるハーネス

| 部品     | 責務                     |
| -------- | ------------------------ |
| tmux     | AIエージェントの作業場所 |
| Markdown | メールと設定ファイル     |
| CLI      | 送る・受け取る・返事する |

- メールに役目・共通ルール・スキル一覧・返事のしかたを載せて渡す
- 送ると相手の受信箱にファイルが1つ。受け取る側はそのIDに返事する
- モデルのAPIを使わず、常駐プロセスなしで動く。各ペインのAIは差し替えられる
- 人間の判断は担当のAIが原文で記録する。会話があふれたら記録を読み直して続ける

---

## GitHub まわり：人間は issue と PR を見て選択肢から選ぶだけ

```mermaid {class: 'deck-figure'}
%%{init: {"flowchart": {"wrappingWidth": 200, "padding": 6}}}%%
flowchart LR
    H["人間<br/>issue コメントを書く<br/>選択肢から選ぶ"] -->|"書く"| G["issue・PR"]
    G -->|"依頼"| T["チーム<br/>Draft PR → CI<br/>→ マージ → 本番確認"]
    T -->|"結果を書く"| G
    G -->|"読む"| H
    G -.->|"ブリッジ"| T
    classDef human fill:#fef3c7,stroke:#d97706,color:#78350f
    class H human
```

実線はいま使っている流れ。点線は作ったがまだ使っていない流れ

- 人もAIも同じ issue・PR を見る。GitHub を読み書きできるAIなら、どれでも使える
- ブリッジ（作った・まだ使っていない）：issue のコメントとメールをつなぐ。外出先からもチームを率いる（方向）

---

## 差し替わるのはAI。残るのは自分のファイル

**基盤は tmux と Markdown と CLI だけ**

- AIを替えても、役目とルールは同じメールで届く
- 役目・ルール・スキルは自分のMarkdownに書いてある
- やりとりと記録は自分のマシンのファイルに残る
- 人間は窓口と話すだけ。PCの中の社長

**環境が変わっても、自分の役目・スキル・記録はそのまま残る**

<a class="repo-card" href="https://github.com/i9wa4/tmux-panepals">
<span class="name">i9wa4/tmux-panepals</span>
<span class="desc">A toolkit for autonomous AI agents to collaborate as pen pals in tmux.</span>
<span class="url">github.com/i9wa4/tmux-panepals</span>
</a>

<style>
.repo-card { display: block; width: fit-content; max-width: 100%; margin-top: 14px; padding: 8px 16px 10px; border-radius: 8px; border: 2px solid #1d4ed8; background: #eff6ff; text-decoration: none; }
.repo-card span { display: block; overflow-wrap: anywhere; }
.repo-card .name { font-size: 20px; font-weight: 600; color: #1d4ed8; }
.repo-card .desc { font-size: 16px; color: #334155; }
.repo-card .url { font-size: 15px; color: #475569; }
</style>
