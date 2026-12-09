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

## なぜ分ける？ たくさんの仕事を並列でこなすため

<div class="why">

- 1つの仕事だけなら分けると遅くなることもある
- たくさんの仕事を並列で回すために分ける
- 並列が効くのは責務を分けてから
- 役ごとにコンテキストを分けると上限に収まりやすい
- 会話とチェックリストは Markdown に出す

</div>

<style>
.why li { font-size: 1.25em; line-height: 1.5; margin-top: 0.35em; }
</style>

---

## しくみ：入力するコンテキストをそろえるハーネス

<div class="flow" role="img" aria-label="人間が窓口に話し、PanePalsが役目と共通ルールとスキル一覧と話せる相手と返事のしかたを足した1通のメールを、役ごとのペインに届ける図。メールは受信箱と送信済みにファイルで残る。別にAIが記録をMarkdownで書き、引き継ぎや再起動のあとも残すコンテキストとして再開のときに読む">
<div class="row">
<div class="human">人間</div>
<div class="arr">⇄</div>
<div class="win">窓口</div>
<div class="arr">→</div>
<div class="frame purple">
<div class="lbl">PanePals：メールを運ぶ CLI</div>
<div class="chips"><span>送る</span><span>受け取る</span><span>返事する</span></div>
<div class="mail">
<div class="mh">1通のメール（Markdown のファイル）</div>
<div class="add">
<div class="al">PanePals がメールに足す</div>
<div class="r"><b>役目</b><span>受け取る役ごと</span></div>
<div class="r"><b>共通ルール</b><span>全員に同じもの</span></div>
<div class="r"><b>スキル一覧</b><span>全員に同じもの</span></div>
<div class="r"><b>話せる相手</b><span>受け取る役ごと</span></div>
<div class="r"><b>返事のしかた</b><span>このメールのID付き</span></div>
</div>
<div class="r body"><b>本文</b><span>送り手が書いたまま</span></div>
</div>
</div>
<div class="arr">→</div>
<div class="frame blue">
<div class="lbl">tmux のペイン</div>
<div class="role">coordinator</div>
<div class="role">builder</div>
<div class="role">review-lead</div>
<div class="role">approver</div>
<div class="cap">1ペイン＝1つの役<br>中のAIは差し替えられる</div>
</div>
</div>
<div class="row2">
<div class="frame green files"><span class="lbl">ファイル</span><span class="chip">受信箱</span><span class="chip">送信済み</span><span class="cap">送ると両方に残る</span></div>
<div class="rec">
<div class="lbl">記録（Markdown）</div>
<div class="r2">panepals-records スキル：記録はAIが書く決まり</div>
<div class="r2">残すもの：依頼・決定・保留・証跡</div>
<div class="r2">引き継ぎや再起動のあとも残すコンテキスト</div>
<div class="r2">再開するときは記録を読んで続ける</div>
</div>
</div>
<div class="tie">
<div class="t1">送受信の外側は Markdown：役目・ルール・スキル・記録</div>
<div class="t2">依頼には返事の義務がつく。返事がないものは数えて見える</div>
<div class="t2">完了の確認は、依頼した側が基準と証拠で行う</div>
</div>
</div>

<style>
.flow { width: 100%; margin-top: 2px; display: flex; flex-direction: column; align-items: center; gap: 6px; color: #334155; }
.flow .row { display: flex; align-items: center; gap: 8px; }
.flow .row2 { display: flex; align-items: stretch; gap: 14px; }
.flow .human { display: flex; align-items: center; justify-content: center; width: 64px; height: 64px; border-radius: 50%; background: #fef3c7; border: 2px solid #d97706; color: #78350f; font-size: 15px; font-weight: 600; flex: none; }
.flow .win { display: flex; align-items: center; justify-content: center; width: 62px; height: 40px; border-radius: 6px; background: #2563eb; color: #fff; font-size: 15px; font-weight: 600; flex: none; }
.flow .arr { font-size: 22px; line-height: 1; flex: none; }
.flow .frame { border-radius: 8px; border: 2px solid; padding: 4px 11px 6px; }
.flow .frame.purple { background: #f5f3ff; border-color: #7c3aed; }
.flow .frame.blue { background: #eff6ff; border-color: #1d4ed8; width: 232px; flex: none; }
.flow .frame.green { background: #f0fdf4; border-color: #16a34a; display: flex; align-items: center; gap: 8px; padding: 6px 12px; }
.flow .lbl { font-size: 15px; font-weight: 600; }
.flow .chips { display: flex; gap: 8px; margin: 2px 0 4px; }
.flow .chips span, .flow .chip { font-size: 15px; background: #fff; border: 1.5px solid #7c3aed; border-radius: 14px; padding: 0 10px; }
.flow .chip { border-color: #16a34a; }
.flow .mail { background: #fff; border: 2px solid #475569; border-radius: 6px; padding: 3px 8px 4px; }
.flow .mh { font-size: 15px; font-weight: 600; margin-bottom: 2px; }
.flow .add { border-left: 4px solid #7c3aed; padding-left: 7px; margin-bottom: 4px; }
.flow .al { font-size: 15px; color: #6d28d9; font-weight: 600; }
.flow .r { display: flex; justify-content: space-between; gap: 14px; font-size: 15px; line-height: 1.25; }
.flow .r b { font-weight: 600; }
.flow .r span { color: #475569; }
.flow .body { background: #f1f5f9; padding: 0 5px; border-radius: 3px; }
.flow .role { background: #fff; border: 1.5px solid #1d4ed8; border-radius: 5px; font-size: 15px; text-align: center; margin-top: 4px; line-height: 1.4; }
.flow .cap { font-size: 15px; margin-top: 4px; line-height: 1.3; }
.flow .files .cap { margin-top: 0; }
.flow .rec { border: 2px dashed #64748b; border-radius: 8px; background: #f8fafc; padding: 4px 12px 5px; }
.flow .r2 { font-size: 15px; line-height: 1.3; }
.flow .tie { text-align: center; }
.flow .t1 { font-size: 18px; font-weight: 600; color: #4c1d95; }
.flow .t2 { font-size: 15px; line-height: 1.3; }
</style>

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
