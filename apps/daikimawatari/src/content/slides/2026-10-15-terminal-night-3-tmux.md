---
title: "AIとtmuxと私、2026年の現在地"
description: "[登壇資料] Terminal Night 3"
publishedAt: "2026-10-15"
draft: false
categories: ["slides"]
author: "uma-chan"
sourceUrl: "https://i9wa4.github.io/slides/2026-10-15-terminal-night-3-tmux.html"
sourcePath: "slides/2026-10-15-terminal-night-3-tmux.qmd"
sourceRevision: "91cdbb721267b656bfbf28474713757c80010ad0"
theme: default
titleTemplate: '%s | Daiki Mawatari'
colorSchema: light
routerMode: hash
htmlAttrs:
  lang: ja
  data-link-theme: simple
---

# AIとtmuxと私、2026年の現在地

uma-chan · 2026-10-15

PC内のAIエージェントを束ねる社長になる

[2026-10-15 Terminal Night 3 - connpass](https://kichijojipm.connpass.com/event/404746/)

---

## 1. はじめに


---
layout: two-cols-header
layoutClass: "gap-x-8"
class: min-w-0 break-words
---

### 1.1. 自己紹介

::left::

- 名前：
  - uma-chan / Mawatari Daiki
- 仕事：
  - データサイエンスマネージャー
  - データエンジニア
  - MLOpsエンジニア
- 趣味（本職）：
  - dotfiles
  - Vim/Neovim
  - tmux
    - 大tmux時代の到来を待っている
  - Kitty
  - Nix
    - Rustビルド重い😢

::right::

<figure style="margin:0"><img src="./assets/common/icon_hhkb3.png" alt="X: @i9wa4_ | GitHub: @i9wa4"><figcaption style="font-size:0.7em;text-align:left">X: <a href="https://x.com/i9wa4_">@i9wa4_</a> | GitHub: <a href="https://github.com/i9wa4">@i9wa4</a></figcaption></figure>

[GitHub: @i9wa4](https://github.com/i9wa4)

[X: @i9wa4_](https://x.com/i9wa4_)

---

### 1.2. 私とtmux：2026年の現在地





**tmuxでAIエージェント組織を作った**

- プロジェクトごとにチームを作り進捗管理・実装・レビューの担当がいる
  - プロジェクト統括チームもある
- 私はプロジェクト統括チームと会話して進捗の報告を受ける

**今日はこの組織をtmuxでどう動かしているかの話！**

---

### 1.3. 出発点：こんな組織がほしい

**一つの窓口に頼めば複数プロジェクトのAIが動く**

```mermaid
flowchart TB
    H((人間)) <--> P
    P["全体を扱う tmux session"]
    P --> A["project A の tmux session"]
    P --> B["project B の tmux session"]
    classDef human fill:#fef3c7,stroke:#d97706,color:#78350f
    class H human
```

**各プロジェクトには進捗管理・実装・レビューの担当がいる**

---
layout: two-cols-header
layoutClass: "gap-x-8 !grid-cols-[60fr_40fr]"
class: min-w-0 break-words
zoom: 0.75
---

### 1.4. tmuxならAIエージェント実行基盤を作れる

::left::

**プロジェクト毎にtmux sessionを置きpaneにエージェントを並べる**

| tmuxの機能                     | エージェント環境での使い道                       |
| ------------------------------ | ------------------------------------------------ |
| session / window / pane        | 作業とエージェントの整理                         |
| 動的なpane管理                 | エージェントの増減                               |
| `send-keys`                    | 外部からの入力                                   |
| `capture-pane`                 | 作業状況の観測                                   |
| `new-session` / `split-window` | プロジェクトのセッションと担当paneをまとめて起動 |

::right::

<iframe src="https://platform.twitter.com/embed/Tweet.html?id=2110237777833144516&lang=en&dnt=true" title="X post (2026-10-14): AI エージェント時代の波に乗るための tmux 入門" style="width:100%;max-width:380px;height:640px;border:0" loading="lazy"></iframe>

---

### 1.5. AIエージェントはpaneごとに選べる

**Claude CodeもCodexも同じtmuxで動かせる**

```mermaid
flowchart LR
    A["pane 1<br/>Claude Code"] ~~~ B["pane 2<br/>Codex"] ~~~ C["pane 3<br/>別のCLIエージェント"]
    classDef pane fill:#f8fafc,stroke:#64748b,color:#0f172a
    class A,B,C pane
```

- プロジェクトや役割に合わせてAIエージェントを組み合わせる
- AIエージェントを乗り換えてもtmuxの作業環境はそのまま使える

---

### 1.6. 別のpaneにタスクを依頼したその先は？

```bash
tmux send-keys -t %42 "このIssueを修正して" Enter
```

**別のpaneへタスクを依頼できたらその依頼の状態も知りたい**

- 誰に何を頼んだか
- 返事を待っている依頼はどれか
- 後から経緯をたどれるか

---
layout: two-cols-header
layoutClass: "gap-x-8 !grid-cols-[60fr_40fr]"
class: min-w-0 break-words
zoom: 0.75
---

### 1.7. ファイルとCLIによる解決

::left::

**UNIX哲学をAIエージェント組織にも適用する**

- tmuxでAIエージェントの作業場所をつくる
- Markdownで依頼と返事を管理する
  - 設定ファイルもMarkdown
- 小さなコマンド群でできるだけすべてを成立させる

私は `tmux-a2a-postman` というOSSを作って実現させている

::right::

<iframe src="https://platform.twitter.com/embed/Tweet.html?id=2110613906465186122&lang=en&dnt=true" title="X post (2026-10-15): tmux-a2a-postman, the OSS for multi-agent work on tmux" style="width:100%;max-width:380px;height:640px;border:0" loading="lazy"></iframe>

---

### 1.8. 実装もレビューもコマンド承認も分担する

**役割と会話の経路を決めて組織図を自由に作れる**

```mermaid
graph LR
    agent["agent<br/>人間との対話"] --- orchestrator["orchestrator"]
    messenger["messenger<br/>セッション間の窓口"] --- orchestrator
    orchestrator --- worker["worker"]
    orchestrator --- reviewer["reviewer"]
    orchestrator --- approver["approver"]
    classDef dialogue fill:#e0f2fe,stroke:#0891b2,color:#164e63
    classDef interface fill:#dbeafe,stroke:#2563eb,color:#172554
    classDef orchestration fill:#ede9fe,stroke:#7c3aed,color:#4c1d95
    classDef implementation fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef review fill:#fce7f3,stroke:#db2777,color:#831843
    classDef approval fill:#ffedd5,stroke:#ea580c,color:#7c2d12
    class agent dialogue
    class messenger interface
    class orchestrator orchestration
    class worker implementation
    class reviewer review
    class approver approval
```

**approverはコマンド実行の承認担当 → CodexがClaude Codeのコマンド実行承認をする運用も可能！**

---

### 1.9. 上位セッションが下位のチームを束ねる

**人間は最上位のAIエージェントと話して親子セッション同士も会話する**

```mermaid
flowchart LR
    H((人間)) <-->|"依頼・進捗"| PA
    subgraph parent["ghq/github.com/"]
        PA["agent<br/>人間との対話"] <--> PO["orchestrator<br/>全体を管理"]
        PO <--> PM["messenger<br/>interface_node"]
        PO <--> PW["worker"]
        PO <--> PR["reviewer"]
        PO <--> PAP["approver"]
    end
    subgraph dotfiles["ghq/github.com/i9wa4/dotfiles"]
        DM["messenger<br/>interface_node"] <--> DO["orchestrator"]
        DO <--> DW["worker"]
        DO <--> DR["reviewer"]
        DO <--> DAP["approver"]
    end
    subgraph postman["ghq/github.com/i9wa4/tmux-a2a-postman"]
        TM["messenger<br/>interface_node"] <--> TO["orchestrator"]
        TO <--> TW["worker"]
        TO <--> TR["reviewer"]
        TO <--> TAP["approver"]
    end
    PM <-->|"親子間の連絡"| DM
    PM <-->|"親子間の連絡"| TM
    classDef human fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef dialogue fill:#e0f2fe,stroke:#0891b2,color:#164e63
    classDef interface fill:#dbeafe,stroke:#2563eb,color:#172554
    classDef orchestration fill:#ede9fe,stroke:#7c3aed,color:#4c1d95
    classDef implementation fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef review fill:#fce7f3,stroke:#db2777,color:#831843
    classDef approval fill:#ffedd5,stroke:#ea580c,color:#7c2d12
    class H human
    class PA dialogue
    class PM,DM,TM interface
    class PO,DO,TO orchestration
    class PW,DW,TW implementation
    class PR,DR,TR review
    class PAP,DAP,TAP approval
    style parent fill:#eff6ff,stroke:#1d4ed8,stroke-width:3px
    style dotfiles fill:#f8fafc,stroke:#94a3b8
    style postman fill:#f8fafc,stroke:#94a3b8
```

<p style="margin-top: 0"><strong>人間は社長として全プロジェクトの進捗統括レベルの会話をしていく</strong></p>

---

### 1.10. モデルの得意な場所を組織の中に作れる

**役割に合わせてモデルを割り当てる**

| 得意なこと         | 任せる仕事         |
| ------------------ | ------------------ |
| 複雑な推論         | 設計・難しい判断   |
| 実装               | コーディング・修正 |
| 独立した批判的思考 | レビュー・検証     |
| 限定的な素早い判断 | コマンド承認など   |

---

### 1.11. 次はハンズフリー音声 + チャット表示

**ハンズフリー音声会話しつつ詳細は画面で見る**

```mermaid
flowchart LR
    H((人間)) <-->|"話す・聞く<br/>URLを開く"| B["スマホのWebブラウザ<br/>音声 + チャット表示（構想）"]
    B <-->|"tmux-mac-voice"| T["Mac上のtmux<br/>上位agent + チーム"]
    classDef human fill:#fef3c7,stroke:#d97706,color:#78350f
    class H human
```

**目指す体験：**

- 最初に一度開始したら声でやり取りし返事のURLから詳細を開く
  - 「このIssue群を進めておいて」
  - 「全体の進捗はどうなってる？」
- チャットUIから詳細を記載したページのURLをタップする

---

### 1.12. AIとtmuxと私：2026年の現在地

- AIエージェントの実行基盤を自分のtmuxで握る
- tmuxには必要な機能が揃っているからどこまでも行ける
- 新しいモデルもベストプラクティスも自分で選んで取り込める

**今後は……**

tmuxとPCから離れてスマホからAI組織に仕事を頼む社長としての振る舞いを磨く
