---
title: "画像ファイルを使わずに描く図のリファレンス：HTML・CSS・SVG・Mermaid"
description: "技術記事やスライドで使える図を、HTML と CSS、インライン SVG、Mermaid だけで描いた例を種類ごとにたくさん並べたリファレンスです。それぞれの例にソースを付けています。"
publishedAt: "2026-12-12T16:00:00+09:00"
draft: false
listed: true
tags:
  - "diagram"
  - "ai-generated"
---

## 1. はじめに

技術記事やスライドに図を入れるとき、描画ツールで画像を作って貼るのが普通です。でも、ちょっとした箱と矢印や棒グラフなら、HTML と CSS、インライン SVG、Mermaid だけで描けます。テキストなので差分が読めて、あとから直すのも簡単です。文字は選択でき、ダークモードにも追従させられます。文章だけだと読み手が頭の中で組み立てるしかない構造を図にして見せれば、読む負担を減らせます。

この記事はそうした「画像ファイルなしで描ける図」を種類ごとにたくさん並べたリファレンスです。上から順に読む必要はありません。描きたい図に近いものを探して、ソースをコピーして使ってください。

- 例はどれも、このページの上で実際に描画されています。
- 例の下の「ソース」を開くと、その例のコードがそのまま見られます。
- 節の終わりに、スライドでも使えるかどうかを短く書いています。

## 2. 前提：Astro のサイトで書けるもの

この記事の例は Astro（7.4）で作ったこのサイトで書いて、表示を確かめたものです。記事は Markdown で書き、HTML はそのまま出力されます。ほかのツールやサービスでは、同じソースでも表示が変わることがあります。

- 生の HTML、インライン SVG、`<style>` ブロックがそのまま使えます。
- `<style>` はページ全体に効きます。この記事では例ごとに `hp-` で始まるクラスを付けて、その中だけに効くように書いています。
- ` ```mermaid ` のコードブロックはブラウザで Mermaid の図になります。
- 色はブラウザのライト/ダーク設定に追従します。図の線や文字には `currentColor` を使い、塗りは `color-mix()` で文字色や原色を薄めると、どちらのモードでも読めます。
- 本文の幅は約 700 px です。スマートフォンではもっと狭くなるので、横に長い図は折り返すか、横スクロールにします。
- 図には `role="img"` と `aria-label` を付けて、読み上げでも内容が伝わるようにしています。

スライド（Slidev）でも同じ HTML と CSS が使えます。ただしスライドは記事のページの色の設定を読み込まず、ライトモード固定です。スライドの `<style>` はそのスライドの中だけに効きます。

## 3. 箱と矢印

いちばんよく使う図です。flexbox で箱を並べ、間に矢印を置きます。

### 3.1. 横並びの箱と文字の矢印

矢印に文字（→）を使うと、いちばん手軽です。狭い画面では折り返します。

<style>
.hp-chain { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem; margin: 1rem 0; }
.hp-chain .box { padding: .5rem 1rem; border: 2px solid currentColor; border-radius: .5rem; }
.hp-chain .arrow { font-size: 1.5rem; line-height: 1; }
</style>
<div class="hp-chain" role="img" aria-label="入力から処理を経て出力へ進む図">
  <span class="box">入力</span><span class="arrow">→</span>
  <span class="box">処理</span><span class="arrow">→</span>
  <span class="box">出力</span>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-chain { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem; margin: 1rem 0; }
.hp-chain .box { padding: .5rem 1rem; border: 2px solid currentColor; border-radius: .5rem; }
.hp-chain .arrow { font-size: 1.5rem; line-height: 1; }
</style>
<div class="hp-chain" role="img" aria-label="入力から処理を経て出力へ進む図">
  <span class="box">入力</span><span class="arrow">→</span>
  <span class="box">処理</span><span class="arrow">→</span>
  <span class="box">出力</span>
</div>
```

</details>

### 3.2. 色分けした箱と CSS の矢印

矢印を CSS の線と三角形で描くと、太さや色を箱にそろえられます。塗りは原色を `color-mix()` で薄めています。

<style>
.hp-flow { display: flex; flex-wrap: wrap; align-items: center; gap: .25rem; margin: 1rem 0; }
.hp-flow .box { padding: .6rem 1rem; border: 2px solid var(--c); border-radius: .5rem; background: color-mix(in srgb, var(--c) 15%, transparent); font-weight: 600; }
.hp-flow .line { position: relative; width: 2.5rem; height: 2px; background: currentColor; margin-right: 8px; }
.hp-flow .line::after { content: ""; position: absolute; right: -8px; top: -5px; border: 6px solid transparent; border-left: 8px solid currentColor; border-right: 0; }
</style>
<div class="hp-flow" role="img" aria-label="Git から CI を経て本番へ進む図">
  <span class="box" style="--c: #3b82f6">Git</span><span class="line"></span>
  <span class="box" style="--c: #f59e0b">CI</span><span class="line"></span>
  <span class="box" style="--c: #10b981">本番</span>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-flow { display: flex; flex-wrap: wrap; align-items: center; gap: .25rem; margin: 1rem 0; }
.hp-flow .box { padding: .6rem 1rem; border: 2px solid var(--c); border-radius: .5rem; background: color-mix(in srgb, var(--c) 15%, transparent); font-weight: 600; }
.hp-flow .line { position: relative; width: 2.5rem; height: 2px; background: currentColor; margin-right: 8px; }
.hp-flow .line::after { content: ""; position: absolute; right: -8px; top: -5px; border: 6px solid transparent; border-left: 8px solid currentColor; border-right: 0; }
</style>
<div class="hp-flow" role="img" aria-label="Git から CI を経て本番へ進む図">
  <span class="box" style="--c: #3b82f6">Git</span><span class="line"></span>
  <span class="box" style="--c: #f59e0b">CI</span><span class="line"></span>
  <span class="box" style="--c: #10b981">本番</span>
</div>
```

</details>

### 3.3. SVG の線と矢じり

斜めの線や分岐は SVG が向いています。`<marker>` で矢じりを定義し、線の端に付けます。`viewBox` を決めて `width: 100%` にすると、幅に合わせて縮みます。

<style>
.hp-svg-arrows svg { width: 100%; max-width: 32rem; height: auto; display: block; margin: 1rem auto; }
.hp-svg-arrows rect { fill: color-mix(in srgb, currentColor 8%, transparent); stroke: currentColor; stroke-width: 2; }
.hp-svg-arrows text { fill: currentColor; font: 600 15px system-ui, sans-serif; text-anchor: middle; dominant-baseline: middle; }
.hp-svg-arrows path { fill: none; stroke: currentColor; stroke-width: 2; }
.hp-svg-arrows marker path { fill: currentColor; stroke: none; }
</style>
<div class="hp-svg-arrows">
  <svg viewBox="0 0 480 200" role="img" aria-label="ロードバランサーから二つのサーバーに分かれ、同じデータベースにつながる図">
    <defs><marker id="hp-tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z"/></marker></defs>
    <rect x="10" y="75" width="110" height="50" rx="8"/><text x="65" y="100">LB</text>
    <rect x="185" y="15" width="110" height="50" rx="8"/><text x="240" y="40">App 1</text>
    <rect x="185" y="135" width="110" height="50" rx="8"/><text x="240" y="160">App 2</text>
    <rect x="360" y="75" width="110" height="50" rx="8"/><text x="415" y="100">DB</text>
    <path d="M120 92 L183 48" marker-end="url(#hp-tip)"/>
    <path d="M120 108 L183 152" marker-end="url(#hp-tip)"/>
    <path d="M295 48 L358 92" marker-end="url(#hp-tip)"/>
    <path d="M295 152 L358 108" marker-end="url(#hp-tip)"/>
  </svg>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-svg-arrows svg { width: 100%; max-width: 32rem; height: auto; display: block; margin: 1rem auto; }
.hp-svg-arrows rect { fill: color-mix(in srgb, currentColor 8%, transparent); stroke: currentColor; stroke-width: 2; }
.hp-svg-arrows text { fill: currentColor; font: 600 15px system-ui, sans-serif; text-anchor: middle; dominant-baseline: middle; }
.hp-svg-arrows path { fill: none; stroke: currentColor; stroke-width: 2; }
.hp-svg-arrows marker path { fill: currentColor; stroke: none; }
</style>
<div class="hp-svg-arrows">
  <svg viewBox="0 0 480 200" role="img" aria-label="ロードバランサーから二つのサーバーに分かれ、同じデータベースにつながる図">
    <defs><marker id="hp-tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z"/></marker></defs>
    <rect x="10" y="75" width="110" height="50" rx="8"/><text x="65" y="100">LB</text>
    <rect x="185" y="15" width="110" height="50" rx="8"/><text x="240" y="40">App 1</text>
    <rect x="185" y="135" width="110" height="50" rx="8"/><text x="240" y="160">App 2</text>
    <rect x="360" y="75" width="110" height="50" rx="8"/><text x="415" y="100">DB</text>
    <path d="M120 92 L183 48" marker-end="url(#hp-tip)"/>
    <path d="M120 108 L183 152" marker-end="url(#hp-tip)"/>
    <path d="M295 48 L358 92" marker-end="url(#hp-tip)"/>
    <path d="M295 152 L358 108" marker-end="url(#hp-tip)"/>
  </svg>
</div>
```

</details>

### 3.4. 番号付きのステップ

手順の説明には丸数字を線でつないだステップが読みやすいです。`counter()` で番号を自動で振ります。

<style>
.hp-steps { list-style: none; padding: 0; margin: 1rem 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1rem; counter-reset: hp-step; }
.hp-steps li { counter-increment: hp-step; position: relative; padding-top: 2.75rem; text-align: center; }
.hp-steps li::before { content: counter(hp-step); position: absolute; top: 0; left: 50%; translate: -50% 0; width: 2rem; height: 2rem; border-radius: 50%; display: grid; place-items: center; background: #3b82f6; color: #fff; font-weight: 700; }
.hp-steps li + li::after { content: ""; position: absolute; top: 1rem; right: calc(50% + 1.25rem); width: calc(100% - 1.5rem); height: 2px; background: color-mix(in srgb, currentColor 40%, transparent); }
.hp-steps b { display: block; }
.hp-steps small { opacity: .75; }
</style>
<ol class="hp-steps" aria-label="導入の手順">
  <li><b>導入</b><small>パッケージを入れる</small></li>
  <li><b>設定</b><small>設定ファイルを書く</small></li>
  <li><b>実行</b><small>コマンドを動かす</small></li>
  <li><b>確認</b><small>結果を見る</small></li>
</ol>

<details>
<summary>ソース</summary>

```html
<style>
.hp-steps { list-style: none; padding: 0; margin: 1rem 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1rem; counter-reset: hp-step; }
.hp-steps li { counter-increment: hp-step; position: relative; padding-top: 2.75rem; text-align: center; }
.hp-steps li::before { content: counter(hp-step); position: absolute; top: 0; left: 50%; translate: -50% 0; width: 2rem; height: 2rem; border-radius: 50%; display: grid; place-items: center; background: #3b82f6; color: #fff; font-weight: 700; }
.hp-steps li + li::after { content: ""; position: absolute; top: 1rem; right: calc(50% + 1.25rem); width: calc(100% - 1.5rem); height: 2px; background: color-mix(in srgb, currentColor 40%, transparent); }
.hp-steps b { display: block; }
.hp-steps small { opacity: .75; }
</style>
<ol class="hp-steps" aria-label="導入の手順">
  <li><b>導入</b><small>パッケージを入れる</small></li>
  <li><b>設定</b><small>設定ファイルを書く</small></li>
  <li><b>実行</b><small>コマンドを動かす</small></li>
  <li><b>確認</b><small>結果を見る</small></li>
</ol>
```

</details>

### 3.5. 円を描いて回るサイクル

繰り返す流れは円に沿った矢印で描きます。SVG の `path` の円弧（`A`）に矢じりを付けています。

<style>
.hp-cycle { display: block; width: min(100%, 20rem); margin: 1rem auto; }
.hp-cycle .arcs path { fill: none; stroke: currentColor; stroke-width: 2; }
.hp-cycle marker path { fill: currentColor; stroke: none; }
.hp-cycle rect { fill: color-mix(in srgb, #3b82f6 18%, transparent); stroke: #3b82f6; stroke-width: 2; }
.hp-cycle text { fill: currentColor; font-size: 15px; text-anchor: middle; dominant-baseline: central; }
.hp-cycle .hub { font-size: 13px; opacity: .75; }
</style>
<svg class="hp-cycle" viewBox="0 0 320 320" role="img" aria-label="計画、実行、評価、改善を順に回り、また計画に戻るサイクルの図">
  <defs><marker id="hp-cycle-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
  <g class="arcs">
    <path d="M197.6 56.6 A110 110 0 0 1 263.4 122.4" marker-end="url(#hp-cycle-head)"/>
    <path d="M263.4 197.6 A110 110 0 0 1 197.6 263.4" marker-end="url(#hp-cycle-head)"/>
    <path d="M122.4 263.4 A110 110 0 0 1 56.6 197.6" marker-end="url(#hp-cycle-head)"/>
    <path d="M56.6 122.4 A110 110 0 0 1 122.4 56.6" marker-end="url(#hp-cycle-head)"/>
  </g>
  <rect x="120" y="32" width="80" height="36" rx="8"/><text x="160" y="50">計画</text>
  <rect x="230" y="142" width="80" height="36" rx="8"/><text x="270" y="160">実行</text>
  <rect x="120" y="252" width="80" height="36" rx="8"/><text x="160" y="270">評価</text>
  <rect x="10" y="142" width="80" height="36" rx="8"/><text x="50" y="160">改善</text>
  <text class="hub" x="160" y="160">繰り返す</text>
</svg>

<details>
<summary>ソース</summary>

```html
<style>
.hp-cycle { display: block; width: min(100%, 20rem); margin: 1rem auto; }
.hp-cycle .arcs path { fill: none; stroke: currentColor; stroke-width: 2; }
.hp-cycle marker path { fill: currentColor; stroke: none; }
.hp-cycle rect { fill: color-mix(in srgb, #3b82f6 18%, transparent); stroke: #3b82f6; stroke-width: 2; }
.hp-cycle text { fill: currentColor; font-size: 15px; text-anchor: middle; dominant-baseline: central; }
.hp-cycle .hub { font-size: 13px; opacity: .75; }
</style>
<svg class="hp-cycle" viewBox="0 0 320 320" role="img" aria-label="計画、実行、評価、改善を順に回り、また計画に戻るサイクルの図">
  <defs><marker id="hp-cycle-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
  <g class="arcs">
    <path d="M197.6 56.6 A110 110 0 0 1 263.4 122.4" marker-end="url(#hp-cycle-head)"/>
    <path d="M263.4 197.6 A110 110 0 0 1 197.6 263.4" marker-end="url(#hp-cycle-head)"/>
    <path d="M122.4 263.4 A110 110 0 0 1 56.6 197.6" marker-end="url(#hp-cycle-head)"/>
    <path d="M56.6 122.4 A110 110 0 0 1 122.4 56.6" marker-end="url(#hp-cycle-head)"/>
  </g>
  <rect x="120" y="32" width="80" height="36" rx="8"/><text x="160" y="50">計画</text>
  <rect x="230" y="142" width="80" height="36" rx="8"/><text x="270" y="160">実行</text>
  <rect x="120" y="252" width="80" height="36" rx="8"/><text x="160" y="270">評価</text>
  <rect x="10" y="142" width="80" height="36" rx="8"/><text x="50" y="160">改善</text>
  <text class="hub" x="160" y="160">繰り返す</text>
</svg>
```

</details>

### 3.6. ハブと周りのサービス

API ゲートウェイを中心に、つながるサービスを円の上に並べます。位置は `sin()` と `cos()` に角度を渡して計算しています。

<style>
.hp-hub { position: relative; width: min(100%, 22rem); aspect-ratio: 1; margin: 1rem auto; font-size: .8rem; }
.hp-hub::before { content: ""; position: absolute; inset: 12%; border: 1px dashed color-mix(in srgb, currentColor 40%, transparent); border-radius: 50%; }
.hp-hub span { position: absolute; left: 50%; top: 50%; translate: -50% -50%; padding: .35rem .6rem; border: 2px solid #3b82f6; border-radius: .4rem; background: color-mix(in srgb, #3b82f6 15%, transparent); white-space: nowrap; }
@supports (left: calc(cos(0deg) * 1%)) { .hp-hub .svc { left: calc(50% + cos(var(--a)) * 38%); top: calc(50% + sin(var(--a)) * 38%); } }
@supports not (left: calc(cos(0deg) * 1%)) { .hp-hub { display: flex; flex-wrap: wrap; justify-content: center; gap: .5rem; aspect-ratio: auto; } .hp-hub::before { display: none; } .hp-hub span { position: static; translate: none; } }
.hp-hub .core { border-color: #f59e0b; background: color-mix(in srgb, #f59e0b 20%, transparent); font-weight: 700; }
</style>
<div class="hp-hub" role="img" aria-label="API ゲートウェイを中心に、認証、決済、通知、検索、在庫、配送の6つのサービスが周りに並ぶ図">
  <span class="core">API ゲートウェイ</span>
  <span class="svc" style="--a: -90deg">認証</span>
  <span class="svc" style="--a: -30deg">決済</span>
  <span class="svc" style="--a: 30deg">通知</span>
  <span class="svc" style="--a: 90deg">検索</span>
  <span class="svc" style="--a: 150deg">在庫</span>
  <span class="svc" style="--a: 210deg">配送</span>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-hub { position: relative; width: min(100%, 22rem); aspect-ratio: 1; margin: 1rem auto; font-size: .8rem; }
.hp-hub::before { content: ""; position: absolute; inset: 12%; border: 1px dashed color-mix(in srgb, currentColor 40%, transparent); border-radius: 50%; }
.hp-hub span { position: absolute; left: 50%; top: 50%; translate: -50% -50%; padding: .35rem .6rem; border: 2px solid #3b82f6; border-radius: .4rem; background: color-mix(in srgb, #3b82f6 15%, transparent); white-space: nowrap; }
@supports (left: calc(cos(0deg) * 1%)) { .hp-hub .svc { left: calc(50% + cos(var(--a)) * 38%); top: calc(50% + sin(var(--a)) * 38%); } }
@supports not (left: calc(cos(0deg) * 1%)) { .hp-hub { display: flex; flex-wrap: wrap; justify-content: center; gap: .5rem; aspect-ratio: auto; } .hp-hub::before { display: none; } .hp-hub span { position: static; translate: none; } }
.hp-hub .core { border-color: #f59e0b; background: color-mix(in srgb, #f59e0b 20%, transparent); font-weight: 700; }
</style>
<div class="hp-hub" role="img" aria-label="API ゲートウェイを中心に、認証、決済、通知、検索、在庫、配送の6つのサービスが周りに並ぶ図">
  <span class="core">API ゲートウェイ</span>
  <span class="svc" style="--a: -90deg">認証</span>
  <span class="svc" style="--a: -30deg">決済</span>
  <span class="svc" style="--a: 30deg">通知</span>
  <span class="svc" style="--a: 90deg">検索</span>
  <span class="svc" style="--a: 150deg">在庫</span>
  <span class="svc" style="--a: 210deg">配送</span>
</div>
```

</details>

スライドでは：どれもそのまま使えます。スライドは横幅に余裕があるので、3.3 の SVG は大きく表示すると見やすいです。

## 4. 流れと順番

処理の流れやメッセージのやりとりは、Mermaid を使うといちばん手早く描けます。配置は Mermaid が自動で決めます。

### 4.1. フローチャート（Mermaid）

```mermaid
flowchart TD
    start([開始]) --> input[/入力を読む/]
    input --> check{正しい?}
    check -- はい --> save[(保存)]
    check -- いいえ --> error[エラーを返す]
    save --> done([終了])
    error --> done
```

<details>
<summary>ソース</summary>

```text
flowchart TD
    start([開始]) --> input[/入力を読む/]
    input --> check{正しい?}
    check -- はい --> save[(保存)]
    check -- いいえ --> error[エラーを返す]
    save --> done([終了])
    error --> done
```

</details>

### 4.2. シーケンス図（Mermaid）

だれが、だれに、どの順で話すかを描きます。`activate` で処理中の区間を示せます。

```mermaid
sequenceDiagram
    autonumber
    actor U as ユーザー
    participant W as Web
    participant A as API
    participant D as DB
    U->>W: ボタンを押す
    W->>+A: POST /orders
    A->>D: INSERT
    D-->>A: OK
    A-->>-W: 201 Created
    W-->>U: 完了を表示
    Note over W,A: ここは HTTPS
```

<details>
<summary>ソース</summary>

```text
sequenceDiagram
    autonumber
    actor U as ユーザー
    participant W as Web
    participant A as API
    participant D as DB
    U->>W: ボタンを押す
    W->>+A: POST /orders
    A->>D: INSERT
    D-->>A: OK
    A-->>-W: 201 Created
    W-->>U: 完了を表示
    Note over W,A: ここは HTTPS
```

</details>

### 4.3. 状態遷移図（Mermaid）

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Review: 提出
    Review --> Draft: 差し戻し
    Review --> Published: 承認
    Published --> [*]
```

<details>
<summary>ソース</summary>

```text
stateDiagram-v2
    [*] --> Draft
    Draft --> Review: 提出
    Review --> Draft: 差し戻し
    Review --> Published: 承認
    Published --> [*]
```

</details>

### 4.4. HTML だけで描く縦の流れ

Mermaid の見た目を細かく変えたいときや、箱の中に長い説明を入れたいときは HTML で描きます。

<style>
.hp-vflow { display: grid; gap: 0; max-width: 22rem; margin: 1rem auto; }
.hp-vflow .step { border: 2px solid currentColor; border-radius: .5rem; padding: .5rem .75rem; }
.hp-vflow .step small { display: block; opacity: .75; }
.hp-vflow .down { justify-self: center; width: 2px; height: 1.5rem; background: currentColor; position: relative; }
.hp-vflow .down::after { content: ""; position: absolute; left: -5px; bottom: -2px; border: 6px solid transparent; border-top: 8px solid currentColor; border-bottom: 0; }
.hp-vflow .branch { display: grid; grid-template-columns: 1fr 1fr; gap: .5rem; }
.hp-vflow .ok { border-color: #10b981; background: color-mix(in srgb, #10b981 15%, transparent); }
.hp-vflow .ng { border-color: #ef4444; background: color-mix(in srgb, #ef4444 15%, transparent); }
</style>
<div class="hp-vflow" role="img" aria-label="プッシュするとテストが走り、成功ならデプロイ、失敗なら通知する流れ">
  <div class="step"><b>プッシュ</b><small>main ブランチへ</small></div>
  <div class="down"></div>
  <div class="step"><b>テスト</b><small>lint と単体テスト</small></div>
  <div class="down"></div>
  <div class="branch">
    <div class="step ok"><b>成功</b><small>デプロイする</small></div>
    <div class="step ng"><b>失敗</b><small>チャットに通知</small></div>
  </div>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-vflow { display: grid; gap: 0; max-width: 22rem; margin: 1rem auto; }
.hp-vflow .step { border: 2px solid currentColor; border-radius: .5rem; padding: .5rem .75rem; }
.hp-vflow .step small { display: block; opacity: .75; }
.hp-vflow .down { justify-self: center; width: 2px; height: 1.5rem; background: currentColor; position: relative; }
.hp-vflow .down::after { content: ""; position: absolute; left: -5px; bottom: -2px; border: 6px solid transparent; border-top: 8px solid currentColor; border-bottom: 0; }
.hp-vflow .branch { display: grid; grid-template-columns: 1fr 1fr; gap: .5rem; }
.hp-vflow .ok { border-color: #10b981; background: color-mix(in srgb, #10b981 15%, transparent); }
.hp-vflow .ng { border-color: #ef4444; background: color-mix(in srgb, #ef4444 15%, transparent); }
</style>
<div class="hp-vflow" role="img" aria-label="プッシュするとテストが走り、成功ならデプロイ、失敗なら通知する流れ">
  <div class="step"><b>プッシュ</b><small>main ブランチへ</small></div>
  <div class="down"></div>
  <div class="step"><b>テスト</b><small>lint と単体テスト</small></div>
  <div class="down"></div>
  <div class="branch">
    <div class="step ok"><b>成功</b><small>デプロイする</small></div>
    <div class="step ng"><b>失敗</b><small>チャットに通知</small></div>
  </div>
</div>
```

</details>

### 4.5. スイムレーン

だれがどの順で動くかを、横の帯（レーン）に分けて描きます。grid の行をレーン、列を順番に見立てています。

<style>
.hp-lanes { display: grid; grid-template-columns: 3.5rem repeat(4, minmax(0, 1fr)); grid-template-rows: repeat(3, 3.25rem); margin: 1rem 0; font-size: .85rem; }
.hp-lanes .row { grid-column: 1 / -1; border-top: 1px solid color-mix(in srgb, currentColor 30%, transparent); }
.hp-lanes .row:nth-of-type(even) { background: color-mix(in srgb, currentColor 6%, transparent); }
.hp-lanes .lane { grid-column: 1; align-self: center; padding-left: .25rem; font-weight: 700; }
.hp-lanes .step { align-self: center; justify-self: center; text-align: center; padding: .3rem .4rem; border: 2px solid #10b981; border-radius: .4rem; background: color-mix(in srgb, #10b981 18%, transparent); }
</style>
<div class="hp-lanes" role="img" aria-label="顧客、店舗、倉庫の3つのレーンに分けた流れ。1 顧客が注文し、2 店舗が受け付け、3 倉庫が出荷し、4 顧客が受け取る">
  <span class="row" style="grid-row: 1"></span><span class="row" style="grid-row: 2"></span><span class="row" style="grid-row: 3"></span>
  <span class="lane" style="grid-row: 1">顧客</span><span class="lane" style="grid-row: 2">店舗</span><span class="lane" style="grid-row: 3">倉庫</span>
  <span class="step" style="grid-row: 1; grid-column: 2">① 注文</span>
  <span class="step" style="grid-row: 2; grid-column: 3">② 受付</span>
  <span class="step" style="grid-row: 3; grid-column: 4">③ 出荷</span>
  <span class="step" style="grid-row: 1; grid-column: 5">④ 受取</span>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-lanes { display: grid; grid-template-columns: 3.5rem repeat(4, minmax(0, 1fr)); grid-template-rows: repeat(3, 3.25rem); margin: 1rem 0; font-size: .85rem; }
.hp-lanes .row { grid-column: 1 / -1; border-top: 1px solid color-mix(in srgb, currentColor 30%, transparent); }
.hp-lanes .row:nth-of-type(even) { background: color-mix(in srgb, currentColor 6%, transparent); }
.hp-lanes .lane { grid-column: 1; align-self: center; padding-left: .25rem; font-weight: 700; }
.hp-lanes .step { align-self: center; justify-self: center; text-align: center; padding: .3rem .4rem; border: 2px solid #10b981; border-radius: .4rem; background: color-mix(in srgb, #10b981 18%, transparent); }
</style>
<div class="hp-lanes" role="img" aria-label="顧客、店舗、倉庫の3つのレーンに分けた流れ。1 顧客が注文し、2 店舗が受け付け、3 倉庫が出荷し、4 顧客が受け取る">
  <span class="row" style="grid-row: 1"></span><span class="row" style="grid-row: 2"></span><span class="row" style="grid-row: 3"></span>
  <span class="lane" style="grid-row: 1">顧客</span><span class="lane" style="grid-row: 2">店舗</span><span class="lane" style="grid-row: 3">倉庫</span>
  <span class="step" style="grid-row: 1; grid-column: 2">① 注文</span>
  <span class="step" style="grid-row: 2; grid-column: 3">② 受付</span>
  <span class="step" style="grid-row: 3; grid-column: 4">③ 出荷</span>
  <span class="step" style="grid-row: 1; grid-column: 5">④ 受取</span>
</div>
```

</details>

### 4.6. 待ち時間を書いたリクエストの経路

ブラウザから DB までの経路に、区間ごとの待ち時間を添えます。狭い画面では縦に並べ、矢印も下向きに替えています。

<style>
.hp-path { display: flex; align-items: center; gap: .5rem; margin: 1rem 0; font-size: .85rem; }
.hp-path .node { flex: 1; padding: .5rem; text-align: center; border: 2px solid currentColor; border-radius: .5rem; }
.hp-path .node small { display: block; margin-top: .2rem; padding: .05rem .4rem; border-radius: 1rem; background: color-mix(in srgb, #f59e0b 25%, transparent); font-variant-numeric: tabular-nums; }
.hp-path .arrow::before { content: "→"; font-size: 1.25rem; }
.hp-path-total { margin: 0 0 1rem; text-align: right; font-size: .85rem; font-variant-numeric: tabular-nums; }
@media (max-width: 36rem) { .hp-path { flex-direction: column; align-items: stretch; } .hp-path .arrow { text-align: center; } .hp-path .arrow::before { content: "↓"; } }
</style>
<div class="hp-path" role="img" aria-label="ブラウザから CDN まで 12 ミリ秒、CDN からアプリまで 48 ミリ秒、アプリから DB まで 9 ミリ秒。合計 69 ミリ秒">
  <span class="node">ブラウザ</span><span class="arrow" aria-hidden="true"></span>
  <span class="node">CDN<small>12 ms</small></span><span class="arrow" aria-hidden="true"></span>
  <span class="node">アプリ<small>48 ms</small></span><span class="arrow" aria-hidden="true"></span>
  <span class="node">DB<small>9 ms</small></span>
</div>
<p class="hp-path-total">合計 69 ms</p>

<details>
<summary>ソース</summary>

```html
<style>
.hp-path { display: flex; align-items: center; gap: .5rem; margin: 1rem 0; font-size: .85rem; }
.hp-path .node { flex: 1; padding: .5rem; text-align: center; border: 2px solid currentColor; border-radius: .5rem; }
.hp-path .node small { display: block; margin-top: .2rem; padding: .05rem .4rem; border-radius: 1rem; background: color-mix(in srgb, #f59e0b 25%, transparent); font-variant-numeric: tabular-nums; }
.hp-path .arrow::before { content: "→"; font-size: 1.25rem; }
.hp-path-total { margin: 0 0 1rem; text-align: right; font-size: .85rem; font-variant-numeric: tabular-nums; }
@media (max-width: 36rem) { .hp-path { flex-direction: column; align-items: stretch; } .hp-path .arrow { text-align: center; } .hp-path .arrow::before { content: "↓"; } }
</style>
<div class="hp-path" role="img" aria-label="ブラウザから CDN まで 12 ミリ秒、CDN からアプリまで 48 ミリ秒、アプリから DB まで 9 ミリ秒。合計 69 ミリ秒">
  <span class="node">ブラウザ</span><span class="arrow" aria-hidden="true"></span>
  <span class="node">CDN<small>12 ms</small></span><span class="arrow" aria-hidden="true"></span>
  <span class="node">アプリ<small>48 ms</small></span><span class="arrow" aria-hidden="true"></span>
  <span class="node">DB<small>9 ms</small></span>
</div>
<p class="hp-path-total">合計 69 ms</p>
```

</details>

スライドでは：Slidev も Mermaid に対応していて、同じソースが使えます。ただし Mermaid の図は大きさを細かく決めにくいので、文字が小さくならないよう、箱の数を絞るのがおすすめです。4.5 のスイムレーンは HTML なので、大きさを自由に決められます。

## 5. 構造

ものの階層や入れ子を見せる図です。

### 5.1. ツリー

入れ子のリストに線を引くだけで、ディレクトリ構成のようなツリーになります。

<style>
.hp-tree, .hp-tree ul { list-style: none; margin: 0; padding-left: 1.25rem; }
.hp-tree { padding: .75rem 1rem; margin: 1rem 0; border-left: 0; font-family: ui-monospace, monospace; font-size: .9rem; }
.hp-tree li { position: relative; padding-left: .75rem; line-height: 1.9; }
.hp-tree li::before { content: ""; position: absolute; left: -.75rem; top: 0; bottom: 0; border-left: 1px solid color-mix(in srgb, currentColor 50%, transparent); }
.hp-tree li:last-child::before { bottom: auto; height: .95em; }
.hp-tree li::after { content: ""; position: absolute; left: -.75rem; top: .95em; width: 1.1rem; border-top: 1px solid color-mix(in srgb, currentColor 50%, transparent); }
.hp-tree > li { padding-left: 0; }
.hp-tree > li::before, .hp-tree > li::after { display: none; }
</style>
<ul class="hp-tree" aria-label="プロジェクトのディレクトリ構成">
  <li>project/
    <ul>
      <li>src/
        <ul><li>main.ts</li><li>util.ts</li></ul>
      </li>
      <li>tests/
        <ul><li>main.test.ts</li></ul>
      </li>
      <li>package.json</li>
    </ul>
  </li>
</ul>

<details>
<summary>ソース</summary>

```html
<style>
.hp-tree, .hp-tree ul { list-style: none; margin: 0; padding-left: 1.25rem; }
.hp-tree { padding: .75rem 1rem; margin: 1rem 0; border-left: 0; font-family: ui-monospace, monospace; font-size: .9rem; }
.hp-tree li { position: relative; padding-left: .75rem; line-height: 1.9; }
.hp-tree li::before { content: ""; position: absolute; left: -.75rem; top: 0; bottom: 0; border-left: 1px solid color-mix(in srgb, currentColor 50%, transparent); }
.hp-tree li:last-child::before { bottom: auto; height: .95em; }
.hp-tree li::after { content: ""; position: absolute; left: -.75rem; top: .95em; width: 1.1rem; border-top: 1px solid color-mix(in srgb, currentColor 50%, transparent); }
.hp-tree > li { padding-left: 0; }
.hp-tree > li::before, .hp-tree > li::after { display: none; }
</style>
<ul class="hp-tree" aria-label="プロジェクトのディレクトリ構成">
  <li>project/
    <ul>
      <li>src/
        <ul><li>main.ts</li><li>util.ts</li></ul>
      </li>
      <li>tests/
        <ul><li>main.test.ts</li></ul>
      </li>
      <li>package.json</li>
    </ul>
  </li>
</ul>
```

</details>

### 5.2. レイヤー図

上から下に積み重ねた帯で、ソフトウェアの層を描きます。帯の中にさらに箱を並べられます。

<style>
.hp-layers { display: grid; gap: .4rem; margin: 1rem 0; }
.hp-layers .layer { display: grid; grid-template-columns: 7rem 1fr; align-items: center; gap: .5rem; padding: .5rem; border-radius: .5rem; background: color-mix(in srgb, var(--c) 18%, transparent); border: 1px solid var(--c); }
.hp-layers .name { font-weight: 700; }
.hp-layers .items { display: flex; flex-wrap: wrap; gap: .4rem; }
.hp-layers .items span { padding: .15rem .6rem; border-radius: .35rem; background: color-mix(in srgb, currentColor 8%, transparent); font-size: .9rem; }
</style>
<div class="hp-layers" role="img" aria-label="UI、アプリケーション、ドメイン、インフラの四層構造">
  <div class="layer" style="--c: #8b5cf6"><span class="name">UI</span><span class="items"><span>画面</span><span>API ハンドラ</span></span></div>
  <div class="layer" style="--c: #3b82f6"><span class="name">アプリ</span><span class="items"><span>ユースケース</span></span></div>
  <div class="layer" style="--c: #10b981"><span class="name">ドメイン</span><span class="items"><span>エンティティ</span><span>ルール</span></span></div>
  <div class="layer" style="--c: #f59e0b"><span class="name">インフラ</span><span class="items"><span>DB</span><span>キュー</span><span>外部 API</span></span></div>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-layers { display: grid; gap: .4rem; margin: 1rem 0; }
.hp-layers .layer { display: grid; grid-template-columns: 7rem 1fr; align-items: center; gap: .5rem; padding: .5rem; border-radius: .5rem; background: color-mix(in srgb, var(--c) 18%, transparent); border: 1px solid var(--c); }
.hp-layers .name { font-weight: 700; }
.hp-layers .items { display: flex; flex-wrap: wrap; gap: .4rem; }
.hp-layers .items span { padding: .15rem .6rem; border-radius: .35rem; background: color-mix(in srgb, currentColor 8%, transparent); font-size: .9rem; }
</style>
<div class="hp-layers" role="img" aria-label="UI、アプリケーション、ドメイン、インフラの四層構造">
  <div class="layer" style="--c: #8b5cf6"><span class="name">UI</span><span class="items"><span>画面</span><span>API ハンドラ</span></span></div>
  <div class="layer" style="--c: #3b82f6"><span class="name">アプリ</span><span class="items"><span>ユースケース</span></span></div>
  <div class="layer" style="--c: #10b981"><span class="name">ドメイン</span><span class="items"><span>エンティティ</span><span>ルール</span></span></div>
  <div class="layer" style="--c: #f59e0b"><span class="name">インフラ</span><span class="items"><span>DB</span><span>キュー</span><span>外部 API</span></span></div>
</div>
```

</details>

### 5.3. 入れ子の箱

クラウドのアカウントやネットワークの範囲のように、境界の中に何があるかを見せます。点線の枠で境界を表します。

<style>
.hp-nest { margin: 1rem 0; }
.hp-nest .zone { border: 2px dashed color-mix(in srgb, currentColor 55%, transparent); border-radius: .75rem; padding: 1.75rem .75rem .75rem; position: relative; }
.hp-nest .zone > .label { position: absolute; top: .35rem; left: .75rem; font-size: .8rem; font-weight: 700; opacity: .8; }
.hp-nest .row { display: flex; flex-wrap: wrap; gap: .75rem; }
.hp-nest .row > * { flex: 1 1 10rem; }
.hp-nest .svc { border: 2px solid currentColor; border-radius: .5rem; padding: .5rem; text-align: center; background: color-mix(in srgb, currentColor 6%, transparent); }
</style>
<div class="hp-nest" role="img" aria-label="クラウドアカウントの中に公開サブネットと非公開サブネットがあり、それぞれにサービスがある図">
  <div class="zone"><span class="label">クラウドアカウント</span>
    <div class="row">
      <div class="zone"><span class="label">公開サブネット</span><div class="svc">ロードバランサー</div></div>
      <div class="zone"><span class="label">非公開サブネット</span><div class="row"><div class="svc">App</div><div class="svc">DB</div></div></div>
    </div>
  </div>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-nest { margin: 1rem 0; }
.hp-nest .zone { border: 2px dashed color-mix(in srgb, currentColor 55%, transparent); border-radius: .75rem; padding: 1.75rem .75rem .75rem; position: relative; }
.hp-nest .zone > .label { position: absolute; top: .35rem; left: .75rem; font-size: .8rem; font-weight: 700; opacity: .8; }
.hp-nest .row { display: flex; flex-wrap: wrap; gap: .75rem; }
.hp-nest .row > * { flex: 1 1 10rem; }
.hp-nest .svc { border: 2px solid currentColor; border-radius: .5rem; padding: .5rem; text-align: center; background: color-mix(in srgb, currentColor 6%, transparent); }
</style>
<div class="hp-nest" role="img" aria-label="クラウドアカウントの中に公開サブネットと非公開サブネットがあり、それぞれにサービスがある図">
  <div class="zone"><span class="label">クラウドアカウント</span>
    <div class="row">
      <div class="zone"><span class="label">公開サブネット</span><div class="svc">ロードバランサー</div></div>
      <div class="zone"><span class="label">非公開サブネット</span><div class="row"><div class="svc">App</div><div class="svc">DB</div></div></div>
    </div>
  </div>
</div>
```

</details>

### 5.4. マインドマップ（Mermaid）

```mermaid
mindmap
  root((図の描き方))
    HTML と CSS
      flexbox
      grid
    SVG
      線
      矢じり
    Mermaid
      フローチャート
      シーケンス図
```

<details>
<summary>ソース</summary>

```text
mindmap
  root((図の描き方))
    HTML と CSS
      flexbox
      grid
    SVG
      線
      矢じり
    Mermaid
      フローチャート
      シーケンス図
```

</details>

### 5.5. クラス図と ER 図（Mermaid）

設計の説明によく使う二つです。

```mermaid
classDiagram
    class Order {
      +id: string
      +total() number
    }
    class Item {
      +name: string
      +price: number
    }
    Order "1" *-- "many" Item
```

<details>
<summary>ソース</summary>

```text
classDiagram
    class Order {
      +id: string
      +total() number
    }
    class Item {
      +name: string
      +price: number
    }
    Order "1" *-- "many" Item
```

</details>

```mermaid
erDiagram
    USER ||--o{ ORDER : places
    ORDER ||--|{ ORDER_ITEM : contains
    PRODUCT ||--o{ ORDER_ITEM : "is in"
```

<details>
<summary>ソース</summary>

```text
erDiagram
    USER ||--o{ ORDER : places
    ORDER ||--|{ ORDER_ITEM : contains
    PRODUCT ||--o{ ORDER_ITEM : "is in"
```

</details>

### 5.6. ピラミッド

段を積み、全体を `clip-path` で三角形に切り抜きます。上ほど細くなるので、上の段の言葉は短くします。

<style>
.hp-pyramid { display: grid; grid-template-rows: repeat(3, 3rem); width: min(100%, 24rem); margin: 1rem auto; clip-path: polygon(50% 0, 100% 100%, 0 100%); text-align: center; font-weight: 700; }
.hp-pyramid span { display: grid; place-items: center; }
.hp-pyramid span:nth-child(1) { background: color-mix(in srgb, #3b82f6 45%, transparent); padding-top: 1rem; }
.hp-pyramid span:nth-child(2) { background: color-mix(in srgb, #3b82f6 30%, transparent); }
.hp-pyramid span:nth-child(3) { background: color-mix(in srgb, #3b82f6 18%, transparent); }
</style>
<div class="hp-pyramid" role="img" aria-label="上から目的、方針、作業の3段のピラミッド">
  <span>目的</span><span>方針</span><span>作業</span>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-pyramid { display: grid; grid-template-rows: repeat(3, 3rem); width: min(100%, 24rem); margin: 1rem auto; clip-path: polygon(50% 0, 100% 100%, 0 100%); text-align: center; font-weight: 700; }
.hp-pyramid span { display: grid; place-items: center; }
.hp-pyramid span:nth-child(1) { background: color-mix(in srgb, #3b82f6 45%, transparent); padding-top: 1rem; }
.hp-pyramid span:nth-child(2) { background: color-mix(in srgb, #3b82f6 30%, transparent); }
.hp-pyramid span:nth-child(3) { background: color-mix(in srgb, #3b82f6 18%, transparent); }
</style>
<div class="hp-pyramid" role="img" aria-label="上から目的、方針、作業の3段のピラミッド">
  <span>目的</span><span>方針</span><span>作業</span>
</div>
```

</details>

### 5.7. ベン図

半透明の円を重ねると、重なった部分が濃くなります。円と文字の位置は `%` で決めています。

<style>
.hp-venn { position: relative; width: min(100%, 22rem); aspect-ratio: 10 / 9; margin: 1rem auto; font-size: .9rem; font-weight: 700; }
.hp-venn i { position: absolute; width: 55%; aspect-ratio: 1; border-radius: 50%; border: 2px solid var(--c); background: color-mix(in srgb, var(--c) 18%, transparent); }
.hp-venn b { position: absolute; translate: -50% -50%; white-space: nowrap; }
</style>
<div class="hp-venn" role="img" aria-label="デザイン、技術、ビジネスの3つの円が重なるベン図。3つすべてが重なる中央がプロダクト">
  <i style="--c: #3b82f6; left: 8%; top: 0"></i>
  <i style="--c: #10b981; left: 37%; top: 0"></i>
  <i style="--c: #f59e0b; left: 22.5%; top: 38.9%"></i>
  <b style="left: 24%; top: 24%">デザイン</b>
  <b style="left: 76%; top: 24%">技術</b>
  <b style="left: 50%; top: 82%">ビジネス</b>
  <b style="left: 50%; top: 50%; font-size: .75rem">プロダクト</b>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-venn { position: relative; width: min(100%, 22rem); aspect-ratio: 10 / 9; margin: 1rem auto; font-size: .9rem; font-weight: 700; }
.hp-venn i { position: absolute; width: 55%; aspect-ratio: 1; border-radius: 50%; border: 2px solid var(--c); background: color-mix(in srgb, var(--c) 18%, transparent); }
.hp-venn b { position: absolute; translate: -50% -50%; white-space: nowrap; }
</style>
<div class="hp-venn" role="img" aria-label="デザイン、技術、ビジネスの3つの円が重なるベン図。3つすべてが重なる中央がプロダクト">
  <i style="--c: #3b82f6; left: 8%; top: 0"></i>
  <i style="--c: #10b981; left: 37%; top: 0"></i>
  <i style="--c: #f59e0b; left: 22.5%; top: 38.9%"></i>
  <b style="left: 24%; top: 24%">デザイン</b>
  <b style="left: 76%; top: 24%">技術</b>
  <b style="left: 50%; top: 82%">ビジネス</b>
  <b style="left: 50%; top: 50%; font-size: .75rem">プロダクト</b>
</div>
```

</details>

### 5.8. 組織図

上の箱から下の箱へ、線を枝分かれさせます。線は疑似要素の枠線で描いています。

<style>
.hp-org { margin: 1rem 0; text-align: center; font-size: .9rem; }
.hp-org .box { display: inline-block; padding: .4rem .8rem; border: 2px solid currentColor; border-radius: .4rem; }
.hp-org .top { position: relative; margin-bottom: 1rem; }
.hp-org .top::after { content: ""; position: absolute; left: 50%; top: 100%; height: 1rem; border-left: 2px solid currentColor; }
.hp-org .row { position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); padding-top: 1rem; }
.hp-org .row::before { content: ""; position: absolute; top: 0; left: calc(100% / 6); right: calc(100% / 6); border-top: 2px solid currentColor; }
.hp-org .row > div { position: relative; }
.hp-org .row > div::before { content: ""; position: absolute; left: 50%; top: -1rem; height: 1rem; border-left: 2px solid currentColor; }
.hp-org small { display: block; margin-top: .3rem; opacity: .75; }
</style>
<div class="hp-org" role="img" aria-label="代表の下に開発、営業、管理の3つのチームがある組織図">
  <div class="top"><span class="box">代表</span></div>
  <div class="row">
    <div><span class="box">開発</span><small>5人</small></div>
    <div><span class="box">営業</span><small>3人</small></div>
    <div><span class="box">管理</span><small>2人</small></div>
  </div>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-org { margin: 1rem 0; text-align: center; font-size: .9rem; }
.hp-org .box { display: inline-block; padding: .4rem .8rem; border: 2px solid currentColor; border-radius: .4rem; }
.hp-org .top { position: relative; margin-bottom: 1rem; }
.hp-org .top::after { content: ""; position: absolute; left: 50%; top: 100%; height: 1rem; border-left: 2px solid currentColor; }
.hp-org .row { position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); padding-top: 1rem; }
.hp-org .row::before { content: ""; position: absolute; top: 0; left: calc(100% / 6); right: calc(100% / 6); border-top: 2px solid currentColor; }
.hp-org .row > div { position: relative; }
.hp-org .row > div::before { content: ""; position: absolute; left: 50%; top: -1rem; height: 1rem; border-left: 2px solid currentColor; }
.hp-org small { display: block; margin-top: .3rem; opacity: .75; }
</style>
<div class="hp-org" role="img" aria-label="代表の下に開発、営業、管理の3つのチームがある組織図">
  <div class="top"><span class="box">代表</span></div>
  <div class="row">
    <div><span class="box">開発</span><small>5人</small></div>
    <div><span class="box">営業</span><small>3人</small></div>
    <div><span class="box">管理</span><small>2人</small></div>
  </div>
</div>
```

</details>

### 5.9. 関係が光る ER 図

テーブルにマウスを乗せるか Tab キーで選ぶと、つながるキーの列が光り、関係のないテーブルは薄くなります。

<style>
.hp-er { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .75rem; margin: 1rem 0; font-size: .8rem; }
.hp-er .t { border: 2px solid #3b82f6; border-radius: .4rem; overflow: hidden; transition: opacity .2s; }
.hp-er .t:focus-visible { outline: 2px solid #f59e0b; outline-offset: 2px; }
.hp-er b { display: block; padding: .3rem .5rem; background: color-mix(in srgb, #3b82f6 25%, transparent); }
.hp-er span { display: block; padding: .2rem .5rem; border-top: 1px solid color-mix(in srgb, currentColor 15%, transparent); font-family: ui-monospace, monospace; overflow-wrap: anywhere; }
.hp-er:has(.users:is(:hover, :focus)) .k-user,
.hp-er:has(.orders:is(:hover, :focus)) :is(.k-user, .k-order),
.hp-er:has(.items:is(:hover, :focus)) .k-order { background: color-mix(in srgb, #f59e0b 30%, transparent); font-weight: 700; }
.hp-er:has(.users:is(:hover, :focus)) .items, .hp-er:has(.items:is(:hover, :focus)) .users { opacity: .35; }
@media (prefers-reduced-motion: reduce) { .hp-er .t { transition: none; } }
</style>
<div class="hp-er" role="group" aria-label="users、orders、items の3つのテーブル。orders.user_id は users.id を、items.order_id は orders.id を参照する">
  <div class="t users" tabindex="0"><b>users</b><span class="k-user">id (PK)</span><span>name</span></div>
  <div class="t orders" tabindex="0"><b>orders</b><span class="k-order">id (PK)</span><span class="k-user">user_id → users</span><span>ordered_at</span></div>
  <div class="t items" tabindex="0"><b>items</b><span>id (PK)</span><span class="k-order">order_id → orders</span><span>price</span></div>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-er { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .75rem; margin: 1rem 0; font-size: .8rem; }
.hp-er .t { border: 2px solid #3b82f6; border-radius: .4rem; overflow: hidden; transition: opacity .2s; }
.hp-er .t:focus-visible { outline: 2px solid #f59e0b; outline-offset: 2px; }
.hp-er b { display: block; padding: .3rem .5rem; background: color-mix(in srgb, #3b82f6 25%, transparent); }
.hp-er span { display: block; padding: .2rem .5rem; border-top: 1px solid color-mix(in srgb, currentColor 15%, transparent); font-family: ui-monospace, monospace; overflow-wrap: anywhere; }
.hp-er:has(.users:is(:hover, :focus)) .k-user,
.hp-er:has(.orders:is(:hover, :focus)) :is(.k-user, .k-order),
.hp-er:has(.items:is(:hover, :focus)) .k-order { background: color-mix(in srgb, #f59e0b 30%, transparent); font-weight: 700; }
.hp-er:has(.users:is(:hover, :focus)) .items, .hp-er:has(.items:is(:hover, :focus)) .users { opacity: .35; }
@media (prefers-reduced-motion: reduce) { .hp-er .t { transition: none; } }
</style>
<div class="hp-er" role="group" aria-label="users、orders、items の3つのテーブル。orders.user_id は users.id を、items.order_id は orders.id を参照する">
  <div class="t users" tabindex="0"><b>users</b><span class="k-user">id (PK)</span><span>name</span></div>
  <div class="t orders" tabindex="0"><b>orders</b><span class="k-order">id (PK)</span><span class="k-user">user_id → users</span><span>ordered_at</span></div>
  <div class="t items" tabindex="0"><b>items</b><span>id (PK)</span><span class="k-order">order_id → orders</span><span>price</span></div>
</div>
```

</details>

### 5.10. 読み込み元が光るファイルツリー

共通のファイルにマウスを乗せるか Tab キーで選ぶと、そのファイルを読み込んでいるファイルが光ります。変更の影響を説明するときに使えます。

<style>
.hp-deps { margin: 1rem 0; padding: .75rem 1rem; border-radius: .5rem; background: color-mix(in srgb, currentColor 5%, transparent); font-family: ui-monospace, monospace; font-size: .85rem; line-height: 1.9; }
.hp-deps div { padding-left: calc(var(--d, 0) * 1.25rem); }
.hp-deps span { padding: .1rem .35rem; border-radius: .3rem; }
.hp-deps .lib { border: 1px dashed #3b82f6; cursor: pointer; }
.hp-deps .lib:focus-visible { outline: 2px solid #3b82f6; outline-offset: 1px; }
.hp-deps:has(.lib-date:is(:hover, :focus)) .uses-date,
.hp-deps:has(.lib-api:is(:hover, :focus)) .uses-api { background: color-mix(in srgb, #10b981 30%, transparent); font-weight: 700; }
</style>
<div class="hp-deps" role="group" aria-label="date.ts は index.ts と feed.ts が、api.ts は index.ts と post.ts が読み込んでいるファイルツリー">
  <div>src/</div>
  <div style="--d: 1">lib/</div>
  <div style="--d: 2"><span class="lib lib-date" tabindex="0">date.ts</span></div>
  <div style="--d: 2"><span class="lib lib-api" tabindex="0">api.ts</span></div>
  <div style="--d: 1">pages/</div>
  <div style="--d: 2"><span class="uses-date uses-api">index.ts</span></div>
  <div style="--d: 2"><span class="uses-api">post.ts</span></div>
  <div style="--d: 1"><span class="uses-date">feed.ts</span></div>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-deps { margin: 1rem 0; padding: .75rem 1rem; border-radius: .5rem; background: color-mix(in srgb, currentColor 5%, transparent); font-family: ui-monospace, monospace; font-size: .85rem; line-height: 1.9; }
.hp-deps div { padding-left: calc(var(--d, 0) * 1.25rem); }
.hp-deps span { padding: .1rem .35rem; border-radius: .3rem; }
.hp-deps .lib { border: 1px dashed #3b82f6; cursor: pointer; }
.hp-deps .lib:focus-visible { outline: 2px solid #3b82f6; outline-offset: 1px; }
.hp-deps:has(.lib-date:is(:hover, :focus)) .uses-date,
.hp-deps:has(.lib-api:is(:hover, :focus)) .uses-api { background: color-mix(in srgb, #10b981 30%, transparent); font-weight: 700; }
</style>
<div class="hp-deps" role="group" aria-label="date.ts は index.ts と feed.ts が、api.ts は index.ts と post.ts が読み込んでいるファイルツリー">
  <div>src/</div>
  <div style="--d: 1">lib/</div>
  <div style="--d: 2"><span class="lib lib-date" tabindex="0">date.ts</span></div>
  <div style="--d: 2"><span class="lib lib-api" tabindex="0">api.ts</span></div>
  <div style="--d: 1">pages/</div>
  <div style="--d: 2"><span class="uses-date uses-api">index.ts</span></div>
  <div style="--d: 2"><span class="uses-api">post.ts</span></div>
  <div style="--d: 1"><span class="uses-date">feed.ts</span></div>
</div>
```

</details>

スライドでは：ツリーとレイヤー図は文字を大きく表示できるので、スライドに向いています。入れ子の箱は段が深くなると窮屈になるので、二段までがおすすめです。5.9 と 5.10 の光る図は、スライドではマウスを当てないので、光らない状態で見せることになります。

## 6. データのグラフ

数値の大小を見せる図です。データの数が少なければ、グラフ用のライブラリは要りません。

### 6.1. 横棒グラフ

棒の長さを CSS 変数で渡します。数値を変えるだけで棒が伸び縮みします。

<style>
.hp-bars { display: grid; grid-template-columns: max-content 1fr max-content; gap: .4rem .75rem; align-items: center; margin: 1rem 0; }
.hp-bars .bar { height: 1.1rem; width: calc(var(--v) * 1%); background: #3b82f6; border-radius: 0 .25rem .25rem 0; }
.hp-bars .val { font-variant-numeric: tabular-nums; font-size: .9rem; }
</style>
<div class="hp-bars" role="img" aria-label="言語別の利用率。Python 72%、TypeScript 58%、Go 31%、Rust 17%">
  <span>Python</span><span class="bar" style="--v: 72"></span><span class="val">72%</span>
  <span>TypeScript</span><span class="bar" style="--v: 58"></span><span class="val">58%</span>
  <span>Go</span><span class="bar" style="--v: 31"></span><span class="val">31%</span>
  <span>Rust</span><span class="bar" style="--v: 17"></span><span class="val">17%</span>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-bars { display: grid; grid-template-columns: max-content 1fr max-content; gap: .4rem .75rem; align-items: center; margin: 1rem 0; }
.hp-bars .bar { height: 1.1rem; width: calc(var(--v) * 1%); background: #3b82f6; border-radius: 0 .25rem .25rem 0; }
.hp-bars .val { font-variant-numeric: tabular-nums; font-size: .9rem; }
</style>
<div class="hp-bars" role="img" aria-label="言語別の利用率。Python 72%、TypeScript 58%、Go 31%、Rust 17%">
  <span>Python</span><span class="bar" style="--v: 72"></span><span class="val">72%</span>
  <span>TypeScript</span><span class="bar" style="--v: 58"></span><span class="val">58%</span>
  <span>Go</span><span class="bar" style="--v: 31"></span><span class="val">31%</span>
  <span>Rust</span><span class="bar" style="--v: 17"></span><span class="val">17%</span>
</div>
```

</details>

### 6.2. 縦棒グラフ

grid で棒を下にそろえます。棒の高さは `%` で決めます。

<style>
.hp-cols { display: grid; grid-template-columns: repeat(6, 1fr); gap: .5rem; align-items: end; height: 10rem; margin: 1rem 0 0; padding: 0 .25rem; border-bottom: 2px solid currentColor; }
.hp-cols span { height: calc(var(--v) * 1%); background: color-mix(in srgb, #10b981 75%, transparent); border-radius: .25rem .25rem 0 0; position: relative; }
.hp-cols span::after { content: attr(data-v); position: absolute; top: -1.3rem; left: 0; right: 0; text-align: center; font-size: .8rem; }
.hp-cols-x { display: grid; grid-template-columns: repeat(6, 1fr); gap: .5rem; padding: 0 .25rem; margin-bottom: 1rem; text-align: center; font-size: .85rem; }
</style>
<div class="hp-cols" role="img" aria-label="月ごとのデプロイ回数。7月 12、8月 18、9月 9、10月 22、11月 27、12月 15">
  <span style="--v: 44" data-v="12"></span><span style="--v: 67" data-v="18"></span><span style="--v: 33" data-v="9"></span>
  <span style="--v: 81" data-v="22"></span><span style="--v: 100" data-v="27"></span><span style="--v: 56" data-v="15"></span>
</div>
<div class="hp-cols-x" aria-hidden="true"><span>7月</span><span>8月</span><span>9月</span><span>10月</span><span>11月</span><span>12月</span></div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-cols { display: grid; grid-template-columns: repeat(6, 1fr); gap: .5rem; align-items: end; height: 10rem; margin: 1rem 0 0; padding: 0 .25rem; border-bottom: 2px solid currentColor; }
.hp-cols span { height: calc(var(--v) * 1%); background: color-mix(in srgb, #10b981 75%, transparent); border-radius: .25rem .25rem 0 0; position: relative; }
.hp-cols span::after { content: attr(data-v); position: absolute; top: -1.3rem; left: 0; right: 0; text-align: center; font-size: .8rem; }
.hp-cols-x { display: grid; grid-template-columns: repeat(6, 1fr); gap: .5rem; padding: 0 .25rem; margin-bottom: 1rem; text-align: center; font-size: .85rem; }
</style>
<div class="hp-cols" role="img" aria-label="月ごとのデプロイ回数。7月 12、8月 18、9月 9、10月 22、11月 27、12月 15">
  <span style="--v: 44" data-v="12"></span><span style="--v: 67" data-v="18"></span><span style="--v: 33" data-v="9"></span>
  <span style="--v: 81" data-v="22"></span><span style="--v: 100" data-v="27"></span><span style="--v: 56" data-v="15"></span>
</div>
<div class="hp-cols-x" aria-hidden="true"><span>7月</span><span>8月</span><span>9月</span><span>10月</span><span>11月</span><span>12月</span></div>
```

</details>

### 6.3. ドーナツグラフ

`conic-gradient()` で円を塗り分け、真ん中を丸く抜きます。角度は累積の `%` で書きます。

<style>
.hp-donut { display: flex; flex-wrap: wrap; align-items: center; gap: 1.5rem; margin: 1rem 0; }
.hp-donut .ring { width: 9rem; aspect-ratio: 1; border-radius: 50%; background: conic-gradient(#3b82f6 0 45%, #f59e0b 45% 75%, #10b981 75% 90%, #a3a3a3 90% 100%); mask: radial-gradient(circle, transparent 52%, #000 53%); }
.hp-donut ul { list-style: none; padding: 0; margin: 0; }
.hp-donut li::before { content: ""; display: inline-block; width: .8rem; height: .8rem; border-radius: .2rem; margin-right: .5rem; background: var(--c); vertical-align: -.05rem; }
</style>
<div class="hp-donut" role="img" aria-label="時間の使い方。開発 45%、レビュー 30%、会議 15%、その他 10%">
  <div class="ring"></div>
  <ul>
    <li style="--c: #3b82f6">開発 45%</li>
    <li style="--c: #f59e0b">レビュー 30%</li>
    <li style="--c: #10b981">会議 15%</li>
    <li style="--c: #a3a3a3">その他 10%</li>
  </ul>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-donut { display: flex; flex-wrap: wrap; align-items: center; gap: 1.5rem; margin: 1rem 0; }
.hp-donut .ring { width: 9rem; aspect-ratio: 1; border-radius: 50%; background: conic-gradient(#3b82f6 0 45%, #f59e0b 45% 75%, #10b981 75% 90%, #a3a3a3 90% 100%); mask: radial-gradient(circle, transparent 52%, #000 53%); }
.hp-donut ul { list-style: none; padding: 0; margin: 0; }
.hp-donut li::before { content: ""; display: inline-block; width: .8rem; height: .8rem; border-radius: .2rem; margin-right: .5rem; background: var(--c); vertical-align: -.05rem; }
</style>
<div class="hp-donut" role="img" aria-label="時間の使い方。開発 45%、レビュー 30%、会議 15%、その他 10%">
  <div class="ring"></div>
  <ul>
    <li style="--c: #3b82f6">開発 45%</li>
    <li style="--c: #f59e0b">レビュー 30%</li>
    <li style="--c: #10b981">会議 15%</li>
    <li style="--c: #a3a3a3">その他 10%</li>
  </ul>
</div>
```

</details>

### 6.4. 折れ線グラフとスパークライン（SVG）

折れ線は SVG の `<polyline>` で描きます。点の座標を並べるだけです。文中に置く小さな折れ線（スパークライン）も同じ作りです。

<style>
.hp-line svg { width: 100%; max-width: 32rem; height: auto; display: block; margin: 1rem auto; }
.hp-line .grid line { stroke: color-mix(in srgb, currentColor 20%, transparent); }
.hp-line .axis { fill: currentColor; font: 12px system-ui, sans-serif; }
.hp-line polyline { fill: none; stroke: #3b82f6; stroke-width: 3; stroke-linejoin: round; }
.hp-line .area { fill: color-mix(in srgb, #3b82f6 15%, transparent); stroke: none; }
.hp-line circle { fill: #3b82f6; }
</style>
<div class="hp-line">
  <svg viewBox="0 0 400 180" role="img" aria-label="週ごとの応答時間。月 120、火 95、水 110、木 70、金 60 ミリ秒">
    <g class="grid"><line x1="40" y1="20" x2="390" y2="20"/><line x1="40" y1="80" x2="390" y2="80"/><line x1="40" y1="140" x2="390" y2="140"/></g>
    <text class="axis" x="32" y="24" text-anchor="end">120</text><text class="axis" x="32" y="84" text-anchor="end">60</text><text class="axis" x="32" y="144" text-anchor="end">0</text>
    <polygon class="area" points="60,20 140,45 220,30 300,70 380,80 380,140 60,140"/>
    <polyline points="60,20 140,45 220,30 300,70 380,80"/>
    <circle cx="60" cy="20" r="4"/><circle cx="140" cy="45" r="4"/><circle cx="220" cy="30" r="4"/><circle cx="300" cy="70" r="4"/><circle cx="380" cy="80" r="4"/>
    <text class="axis" x="60" y="165" text-anchor="middle">月</text><text class="axis" x="140" y="165" text-anchor="middle">火</text><text class="axis" x="220" y="165" text-anchor="middle">水</text><text class="axis" x="300" y="165" text-anchor="middle">木</text><text class="axis" x="380" y="165" text-anchor="middle">金</text>
  </svg>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-line svg { width: 100%; max-width: 32rem; height: auto; display: block; margin: 1rem auto; }
.hp-line .grid line { stroke: color-mix(in srgb, currentColor 20%, transparent); }
.hp-line .axis { fill: currentColor; font: 12px system-ui, sans-serif; }
.hp-line polyline { fill: none; stroke: #3b82f6; stroke-width: 3; stroke-linejoin: round; }
.hp-line .area { fill: color-mix(in srgb, #3b82f6 15%, transparent); stroke: none; }
.hp-line circle { fill: #3b82f6; }
</style>
<div class="hp-line">
  <svg viewBox="0 0 400 180" role="img" aria-label="週ごとの応答時間。月 120、火 95、水 110、木 70、金 60 ミリ秒">
    <g class="grid"><line x1="40" y1="20" x2="390" y2="20"/><line x1="40" y1="80" x2="390" y2="80"/><line x1="40" y1="140" x2="390" y2="140"/></g>
    <text class="axis" x="32" y="24" text-anchor="end">120</text><text class="axis" x="32" y="84" text-anchor="end">60</text><text class="axis" x="32" y="144" text-anchor="end">0</text>
    <polygon class="area" points="60,20 140,45 220,30 300,70 380,80 380,140 60,140"/>
    <polyline points="60,20 140,45 220,30 300,70 380,80"/>
    <circle cx="60" cy="20" r="4"/><circle cx="140" cy="45" r="4"/><circle cx="220" cy="30" r="4"/><circle cx="300" cy="70" r="4"/><circle cx="380" cy="80" r="4"/>
    <text class="axis" x="60" y="165" text-anchor="middle">月</text><text class="axis" x="140" y="165" text-anchor="middle">火</text><text class="axis" x="220" y="165" text-anchor="middle">水</text><text class="axis" x="300" y="165" text-anchor="middle">木</text><text class="axis" x="380" y="165" text-anchor="middle">金</text>
  </svg>
</div>
```

</details>

<style>
.hp-spark svg { width: 5rem; height: 1.2rem; vertical-align: -.2rem; }
.hp-spark polyline { fill: none; stroke: #10b981; stroke-width: 2; }
</style>
<p class="hp-spark">今週のビルド時間 <svg viewBox="0 0 100 24" role="img" aria-label="下がり続けている"><polyline points="0,4 20,8 40,6 60,14 80,16 100,20"/></svg> は下がり続けています。</p>

<details>
<summary>ソース（スパークライン）</summary>

```html
<style>
.hp-spark svg { width: 5rem; height: 1.2rem; vertical-align: -.2rem; }
.hp-spark polyline { fill: none; stroke: #10b981; stroke-width: 2; }
</style>
<p class="hp-spark">今週のビルド時間 <svg viewBox="0 0 100 24" role="img" aria-label="下がり続けている"><polyline points="0,4 20,8 40,6 60,14 80,16 100,20"/></svg> は下がり続けています。</p>
```

</details>

### 6.5. 進み具合のメーター

HTML の `<progress>` と `<meter>` はそれだけでバーを描きます。`accent-color` で色を変えられます。

<style>
.hp-meter { display: grid; grid-template-columns: max-content 1fr max-content; gap: .5rem .75rem; align-items: center; margin: 1rem 0; }
.hp-meter progress, .hp-meter meter { width: 100%; height: 1rem; accent-color: #3b82f6; }
</style>
<div class="hp-meter">
  <label for="hp-p1">移行作業</label><progress id="hp-p1" max="100" value="70">70%</progress><span>70%</span>
  <label for="hp-m1">ディスク使用量</label><meter id="hp-m1" min="0" max="100" low="60" high="85" optimum="20" value="90">90%</meter><span>90%</span>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-meter { display: grid; grid-template-columns: max-content 1fr max-content; gap: .5rem .75rem; align-items: center; margin: 1rem 0; }
.hp-meter progress, .hp-meter meter { width: 100%; height: 1rem; accent-color: #3b82f6; }
</style>
<div class="hp-meter">
  <label for="hp-p1">移行作業</label><progress id="hp-p1" max="100" value="70">70%</progress><span>70%</span>
  <label for="hp-m1">ディスク使用量</label><meter id="hp-m1" min="0" max="100" low="60" high="85" optimum="20" value="90">90%</meter><span>90%</span>
</div>
```

</details>

### 6.6. Mermaid のグラフ

Mermaid には円グラフ、XY グラフ、四象限図、サンキー図、レーダーチャートなどもあります。データを書くだけで描けますが、色や文字の大きさは細かく調整できません。サンキー図はこのサイトで使っている Mermaid（12.4）ではラベルに日本語を使えないので、英語で書いています。

円グラフとレーダーチャートは、ソースの先頭の `config` で色を決めています。決めないとダークモードでは灰色ばかりになり、見分けにくくなります。

```mermaid
---
config:
  themeVariables:
    pie1: "#3b82f6"
    pie2: "#f59e0b"
    pie3: "#10b981"
    pie4: "#a3a3a3"
---
pie title 問い合わせの内訳
    "使い方" : 42
    "不具合" : 28
    "要望" : 18
    "その他" : 12
```

<details>
<summary>ソース</summary>

```text
---
config:
  themeVariables:
    pie1: "#3b82f6"
    pie2: "#f59e0b"
    pie3: "#10b981"
    pie4: "#a3a3a3"
---
pie title 問い合わせの内訳
    "使い方" : 42
    "不具合" : 28
    "要望" : 18
    "その他" : 12
```

</details>

```mermaid
xychart
    title "月ごとの記事数"
    x-axis ["7月", "8月", "9月", "10月", "11月", "12月"]
    y-axis "記事数" 0 --> 12
    bar [3, 5, 2, 8, 10, 6]
    line [3, 5, 2, 8, 10, 6]
```

<details>
<summary>ソース</summary>

```text
xychart
    title "月ごとの記事数"
    x-axis ["7月", "8月", "9月", "10月", "11月", "12月"]
    y-axis "記事数" 0 --> 12
    bar [3, 5, 2, 8, 10, 6]
    line [3, 5, 2, 8, 10, 6]
```

</details>

```mermaid
quadrantChart
    title 改善案の優先度
    x-axis 手間が大きい --> 手間が小さい
    y-axis 効果が小さい --> 効果が大きい
    quadrant-1 すぐやる
    quadrant-2 計画する
    quadrant-3 やらない
    quadrant-4 ついでにやる
    キャッシュ: [0.8, 0.85]
    全面書き直し: [0.15, 0.7]
    ログ整理: [0.7, 0.3]
    新フレームワーク: [0.2, 0.2]
```

<details>
<summary>ソース</summary>

```text
quadrantChart
    title 改善案の優先度
    x-axis 手間が大きい --> 手間が小さい
    y-axis 効果が小さい --> 効果が大きい
    quadrant-1 すぐやる
    quadrant-2 計画する
    quadrant-3 やらない
    quadrant-4 ついでにやる
    キャッシュ: [0.8, 0.85]
    全面書き直し: [0.15, 0.7]
    ログ整理: [0.7, 0.3]
    新フレームワーク: [0.2, 0.2]
```

</details>

```mermaid
sankey-beta

Budget,Dev,60
Budget,Ops,25
Budget,Ads,15
Dev,People,45
Dev,Tools,15
```

<details>
<summary>ソース</summary>

```text
sankey-beta

Budget,Dev,60
Budget,Ops,25
Budget,Ads,15
Dev,People,45
Dev,Tools,15
```

</details>

```mermaid
---
config:
  themeVariables:
    cScale0: "#3b82f6"
    cScale1: "#f59e0b"
---
radar-beta
    title チームのスキル
    axis a["設計"], b["実装"], c["テスト"], d["運用"], e["文書"]
    curve now["今"]{3, 4, 2, 3, 2}
    curve goal["目標"]{4, 4, 4, 4, 3}
    max 5
```

<details>
<summary>ソース</summary>

```text
---
config:
  themeVariables:
    cScale0: "#3b82f6"
    cScale1: "#f59e0b"
---
radar-beta
    title チームのスキル
    axis a["設計"], b["実装"], c["テスト"], d["運用"], e["文書"]
    curve now["今"]{3, 4, 2, 3, 2}
    curve goal["目標"]{4, 4, 4, 4, 3}
    max 5
```

</details>

### 6.7. 100% 積み上げ棒グラフ

内訳の割合を、1 本の棒を区切って見せます。区切りの幅は `flex-basis` に割合をそのまま書きます。

<style>
.hp-stack { display: grid; grid-template-columns: 4rem 1fr; gap: .4rem .5rem; align-items: center; margin: 1rem 0; font-size: .8rem; }
.hp-stack .bar { display: flex; height: 1.75rem; border-radius: .3rem; overflow: hidden; }
.hp-stack .bar span { display: grid; place-items: center; background: color-mix(in srgb, var(--c) 40%, transparent); }
.hp-stack .key { grid-column: 2; display: flex; flex-wrap: wrap; gap: .25rem 1rem; }
.hp-stack .key span::before { content: ""; display: inline-block; width: .75rem; height: .75rem; margin-right: .3rem; vertical-align: -.1rem; border-radius: .15rem; background: color-mix(in srgb, var(--c) 40%, transparent); }
</style>
<div class="hp-stack" role="img" aria-label="閲覧した端末の割合。2025年はスマートフォン55%、PC35%、その他10%。2026年はスマートフォン65%、PC28%、その他7%">
  <span>2025年</span><div class="bar"><span style="--c: #3b82f6; flex-basis: 55%">55%</span><span style="--c: #10b981; flex-basis: 35%">35%</span><span style="--c: #f59e0b; flex-basis: 10%">10%</span></div>
  <span>2026年</span><div class="bar"><span style="--c: #3b82f6; flex-basis: 65%">65%</span><span style="--c: #10b981; flex-basis: 28%">28%</span><span style="--c: #f59e0b; flex-basis: 7%">7%</span></div>
  <div class="key"><span style="--c: #3b82f6">スマートフォン</span><span style="--c: #10b981">PC</span><span style="--c: #f59e0b">その他</span></div>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-stack { display: grid; grid-template-columns: 4rem 1fr; gap: .4rem .5rem; align-items: center; margin: 1rem 0; font-size: .8rem; }
.hp-stack .bar { display: flex; height: 1.75rem; border-radius: .3rem; overflow: hidden; }
.hp-stack .bar span { display: grid; place-items: center; background: color-mix(in srgb, var(--c) 40%, transparent); }
.hp-stack .key { grid-column: 2; display: flex; flex-wrap: wrap; gap: .25rem 1rem; }
.hp-stack .key span::before { content: ""; display: inline-block; width: .75rem; height: .75rem; margin-right: .3rem; vertical-align: -.1rem; border-radius: .15rem; background: color-mix(in srgb, var(--c) 40%, transparent); }
</style>
<div class="hp-stack" role="img" aria-label="閲覧した端末の割合。2025年はスマートフォン55%、PC35%、その他10%。2026年はスマートフォン65%、PC28%、その他7%">
  <span>2025年</span><div class="bar"><span style="--c: #3b82f6; flex-basis: 55%">55%</span><span style="--c: #10b981; flex-basis: 35%">35%</span><span style="--c: #f59e0b; flex-basis: 10%">10%</span></div>
  <span>2026年</span><div class="bar"><span style="--c: #3b82f6; flex-basis: 65%">65%</span><span style="--c: #10b981; flex-basis: 28%">28%</span><span style="--c: #f59e0b; flex-basis: 7%">7%</span></div>
  <div class="key"><span style="--c: #3b82f6">スマートフォン</span><span style="--c: #10b981">PC</span><span style="--c: #f59e0b">その他</span></div>
</div>
```

</details>

### 6.8. ワッフルチャート

10 × 10 のマスのうち、割合の数だけ塗ります。塗るマスは `:nth-child(-n + 37)` で選んでいます。

<style>
.hp-waffle { display: grid; grid-template-columns: repeat(10, 1fr); gap: 3px; width: min(100%, 12rem); margin: 1rem auto .25rem; }
.hp-waffle i { aspect-ratio: 1; border-radius: 2px; background: color-mix(in srgb, currentColor 12%, transparent); }
.hp-waffle i:nth-child(-n + 37) { background: #8b5cf6; }
.hp-waffle-note { text-align: center; font-size: .85rem; margin: 0 0 1rem; }
</style>
<div class="hp-waffle" role="img" aria-label="100マスのうち37マスを塗ったワッフルチャート。37%"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
<p class="hp-waffle-note">テストを自動化した割合：37%</p>

<details>
<summary>ソース</summary>

```html
<style>
.hp-waffle { display: grid; grid-template-columns: repeat(10, 1fr); gap: 3px; width: min(100%, 12rem); margin: 1rem auto .25rem; }
.hp-waffle i { aspect-ratio: 1; border-radius: 2px; background: color-mix(in srgb, currentColor 12%, transparent); }
.hp-waffle i:nth-child(-n + 37) { background: #8b5cf6; }
.hp-waffle-note { text-align: center; font-size: .85rem; margin: 0 0 1rem; }
</style>
<div class="hp-waffle" role="img" aria-label="100マスのうち37マスを塗ったワッフルチャート。37%"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
<p class="hp-waffle-note">テストを自動化した割合：37%</p>
```

</details>

### 6.9. 半円のゲージ

`conic-gradient()` で半円を塗り、`mask` で内側をくり抜きます。値は CSS 変数 `--v`（0〜100）で渡します。

<style>
.hp-gauge { --v: 72; position: relative; width: min(100%, 14rem); aspect-ratio: 2 / 1; margin: 1rem auto; border-radius: 14rem 14rem 0 0; background: conic-gradient(from 270deg at 50% 100%, #10b981 calc(var(--v) * 1.8deg), color-mix(in srgb, currentColor 15%, transparent) 0 180deg, transparent 0); mask: radial-gradient(circle at 50% 100%, transparent 58%, #000 59%); }
.hp-gauge-value { text-align: center; margin: -2.25rem 0 1rem; font-size: 1.5rem; font-weight: 700; }
</style>
<div class="hp-gauge" role="img" aria-label="半円のゲージ。72%"></div>
<p class="hp-gauge-value">72%</p>

<details>
<summary>ソース</summary>

```html
<style>
.hp-gauge { --v: 72; position: relative; width: min(100%, 14rem); aspect-ratio: 2 / 1; margin: 1rem auto; border-radius: 14rem 14rem 0 0; background: conic-gradient(from 270deg at 50% 100%, #10b981 calc(var(--v) * 1.8deg), color-mix(in srgb, currentColor 15%, transparent) 0 180deg, transparent 0); mask: radial-gradient(circle at 50% 100%, transparent 58%, #000 59%); }
.hp-gauge-value { text-align: center; margin: -2.25rem 0 1rem; font-size: 1.5rem; font-weight: 700; }
</style>
<div class="hp-gauge" role="img" aria-label="半円のゲージ。72%"></div>
<p class="hp-gauge-value">72%</p>
```

</details>

### 6.10. ファネル

段ごとに幅を狭めた帯を中央にそろえ、`clip-path` で台形に切ります。帯の幅は値の大小の目安で、値に比例させてはいません。

<style>
.hp-funnel { display: grid; justify-items: center; gap: 3px; margin: 1rem 0; font-size: .85rem; }
.hp-funnel span { width: var(--w); padding: .5rem 0; text-align: center; background: color-mix(in srgb, #ef4444 var(--p), transparent); clip-path: polygon(0 0, 100% 0, calc(100% - .75rem) 100%, .75rem 100%); }
</style>
<div class="hp-funnel" role="img" aria-label="訪問10,000人、会員登録3,000人、購入600人のファネル">
  <span style="--w: 100%; --p: 18%">訪問 10,000 人</span>
  <span style="--w: 75%; --p: 30%">会員登録 3,000 人</span>
  <span style="--w: 50%; --p: 45%">購入 600 人</span>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-funnel { display: grid; justify-items: center; gap: 3px; margin: 1rem 0; font-size: .85rem; }
.hp-funnel span { width: var(--w); padding: .5rem 0; text-align: center; background: color-mix(in srgb, #ef4444 var(--p), transparent); clip-path: polygon(0 0, 100% 0, calc(100% - .75rem) 100%, .75rem 100%); }
</style>
<div class="hp-funnel" role="img" aria-label="訪問10,000人、会員登録3,000人、購入600人のファネル">
  <span style="--w: 100%; --p: 18%">訪問 10,000 人</span>
  <span style="--w: 75%; --p: 30%">会員登録 3,000 人</span>
  <span style="--w: 50%; --p: 45%">購入 600 人</span>
</div>
```

</details>

### 6.11. 散布図

点の位置で 2 つの量の関係を見せます。SVG の `circle` を座標どおりに置き、軸は `line` で引いています。

<style>
.hp-scatter { display: block; width: min(100%, 26rem); margin: 1rem auto; }
.hp-scatter line { stroke: currentColor; stroke-width: 1; opacity: .5; }
.hp-scatter circle { fill: color-mix(in srgb, #3b82f6 55%, transparent); stroke: #3b82f6; }
.hp-scatter text { fill: currentColor; font-size: 12px; }
</style>
<svg class="hp-scatter" viewBox="0 0 320 220" role="img" aria-label="記事の長さと読まれた時間の散布図。長い記事ほど読まれた時間も長い傾向がある">
  <line x1="40" y1="190" x2="310" y2="190"/><line x1="40" y1="10" x2="40" y2="190"/>
  <text x="175" y="214" text-anchor="middle">記事の長さ</text>
  <text x="14" y="100" text-anchor="middle" transform="rotate(-90 14 100)">読まれた時間</text>
  <circle cx="70" cy="170" r="5"/><circle cx="95" cy="150" r="5"/><circle cx="120" cy="160" r="5"/><circle cx="140" cy="128" r="5"/>
  <circle cx="165" cy="120" r="5"/><circle cx="190" cy="96" r="5"/><circle cx="210" cy="110" r="5"/><circle cx="235" cy="72" r="5"/>
  <circle cx="260" cy="64" r="5"/><circle cx="285" cy="40" r="5"/>
</svg>

<details>
<summary>ソース</summary>

```html
<style>
.hp-scatter { display: block; width: min(100%, 26rem); margin: 1rem auto; }
.hp-scatter line { stroke: currentColor; stroke-width: 1; opacity: .5; }
.hp-scatter circle { fill: color-mix(in srgb, #3b82f6 55%, transparent); stroke: #3b82f6; }
.hp-scatter text { fill: currentColor; font-size: 12px; }
</style>
<svg class="hp-scatter" viewBox="0 0 320 220" role="img" aria-label="記事の長さと読まれた時間の散布図。長い記事ほど読まれた時間も長い傾向がある">
  <line x1="40" y1="190" x2="310" y2="190"/><line x1="40" y1="10" x2="40" y2="190"/>
  <text x="175" y="214" text-anchor="middle">記事の長さ</text>
  <text x="14" y="100" text-anchor="middle" transform="rotate(-90 14 100)">読まれた時間</text>
  <circle cx="70" cy="170" r="5"/><circle cx="95" cy="150" r="5"/><circle cx="120" cy="160" r="5"/><circle cx="140" cy="128" r="5"/>
  <circle cx="165" cy="120" r="5"/><circle cx="190" cy="96" r="5"/><circle cx="210" cy="110" r="5"/><circle cx="235" cy="72" r="5"/>
  <circle cx="260" cy="64" r="5"/><circle cx="285" cy="40" r="5"/>
</svg>
```

</details>

### 6.12. ダンベルチャート

2 つの時点の値を線でつなぎ、変化の向きと大きさを見せます。点の位置は `left` に `%` で書きます。

<style>
.hp-dumbbell { display: grid; grid-template-columns: 4.5rem 1fr; gap: .9rem .5rem; align-items: center; margin: 1rem 0; font-size: .85rem; }
.hp-dumbbell .track { position: relative; height: 1rem; }
.hp-dumbbell .track::before { content: ""; position: absolute; top: 50%; left: min(var(--a), var(--b)); right: calc(100% - max(var(--a), var(--b))); translate: 0 -50%; border-top: 3px solid color-mix(in srgb, currentColor 30%, transparent); }
.hp-dumbbell i { position: absolute; top: 50%; width: .8rem; height: .8rem; border-radius: 50%; translate: -50% -50%; }
.hp-dumbbell .before { left: var(--a); background: color-mix(in srgb, currentColor 45%, transparent); }
.hp-dumbbell .after { left: var(--b); background: #10b981; }
.hp-dumbbell .key { grid-column: 2; font-size: .8rem; opacity: .8; }
</style>
<div class="hp-dumbbell" role="img" aria-label="改善前と改善後の処理時間。ビルドは80秒から30秒、テストは60秒から45秒、デプロイは40秒から20秒">
  <span>ビルド</span><div class="track" style="--a: 80%; --b: 30%"><i class="before"></i><i class="after"></i></div>
  <span>テスト</span><div class="track" style="--a: 60%; --b: 45%"><i class="before"></i><i class="after"></i></div>
  <span>デプロイ</span><div class="track" style="--a: 40%; --b: 20%"><i class="before"></i><i class="after"></i></div>
  <span class="key">灰色が改善前、緑が改善後（右ほど遅い）</span>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-dumbbell { display: grid; grid-template-columns: 4.5rem 1fr; gap: .9rem .5rem; align-items: center; margin: 1rem 0; font-size: .85rem; }
.hp-dumbbell .track { position: relative; height: 1rem; }
.hp-dumbbell .track::before { content: ""; position: absolute; top: 50%; left: min(var(--a), var(--b)); right: calc(100% - max(var(--a), var(--b))); translate: 0 -50%; border-top: 3px solid color-mix(in srgb, currentColor 30%, transparent); }
.hp-dumbbell i { position: absolute; top: 50%; width: .8rem; height: .8rem; border-radius: 50%; translate: -50% -50%; }
.hp-dumbbell .before { left: var(--a); background: color-mix(in srgb, currentColor 45%, transparent); }
.hp-dumbbell .after { left: var(--b); background: #10b981; }
.hp-dumbbell .key { grid-column: 2; font-size: .8rem; opacity: .8; }
</style>
<div class="hp-dumbbell" role="img" aria-label="改善前と改善後の処理時間。ビルドは80秒から30秒、テストは60秒から45秒、デプロイは40秒から20秒">
  <span>ビルド</span><div class="track" style="--a: 80%; --b: 30%"><i class="before"></i><i class="after"></i></div>
  <span>テスト</span><div class="track" style="--a: 60%; --b: 45%"><i class="before"></i><i class="after"></i></div>
  <span>デプロイ</span><div class="track" style="--a: 40%; --b: 20%"><i class="before"></i><i class="after"></i></div>
  <span class="key">灰色が改善前、緑が改善後（右ほど遅い）</span>
</div>
```

</details>

### 6.13. 予定と実績の棒

実績を塗りつぶし、予定を斜線で描き分けます。斜線は `repeating-linear-gradient()` で作っています。

<style>
.hp-plan { display: grid; grid-template-columns: 3.5rem 1fr; gap: .4rem .5rem; align-items: center; margin: 1rem 0; font-size: .85rem; }
.hp-plan .bar { display: flex; height: 1.4rem; }
.hp-plan .done { width: var(--d); background: #3b82f6; border-radius: .25rem 0 0 .25rem; }
.hp-plan .todo { width: var(--t); border: 1px solid #3b82f6; border-left: 0; border-radius: 0 .25rem .25rem 0; background: repeating-linear-gradient(45deg, color-mix(in srgb, #3b82f6 35%, transparent) 0 4px, transparent 4px 9px); }
</style>
<div class="hp-plan" role="img" aria-label="月ごとの記事数。4月は実績6本、5月は実績4本と予定3本、6月は予定8本">
  <span>4月</span><div class="bar"><span class="done" style="--d: 60%"></span></div>
  <span>5月</span><div class="bar"><span class="done" style="--d: 40%"></span><span class="todo" style="--t: 30%"></span></div>
  <span>6月</span><div class="bar"><span class="todo" style="--t: 80%; border-left: 1px solid #3b82f6; border-radius: .25rem"></span></div>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-plan { display: grid; grid-template-columns: 3.5rem 1fr; gap: .4rem .5rem; align-items: center; margin: 1rem 0; font-size: .85rem; }
.hp-plan .bar { display: flex; height: 1.4rem; }
.hp-plan .done { width: var(--d); background: #3b82f6; border-radius: .25rem 0 0 .25rem; }
.hp-plan .todo { width: var(--t); border: 1px solid #3b82f6; border-left: 0; border-radius: 0 .25rem .25rem 0; background: repeating-linear-gradient(45deg, color-mix(in srgb, #3b82f6 35%, transparent) 0 4px, transparent 4px 9px); }
</style>
<div class="hp-plan" role="img" aria-label="月ごとの記事数。4月は実績6本、5月は実績4本と予定3本、6月は予定8本">
  <span>4月</span><div class="bar"><span class="done" style="--d: 60%"></span></div>
  <span>5月</span><div class="bar"><span class="done" style="--d: 40%"></span><span class="todo" style="--t: 30%"></span></div>
  <span>6月</span><div class="bar"><span class="todo" style="--t: 80%; border-left: 1px solid #3b82f6; border-radius: .25rem"></span></div>
</div>
```

</details>

### 6.14. 速くなった倍率を添えたベンチマーク

変更前と変更後の時間を棒で比べ、何倍速くなったかをバッジで添えます。数字は `tabular-nums` で桁をそろえ、棒の色は `light-dark()` でモードごとに決めています。

<style>
.hp-bench { margin: 1rem 0; font-size: .85rem; }
.hp-bench .row { display: grid; grid-template-columns: 4rem 1fr 4.5rem; gap: .5rem; align-items: center; margin-bottom: .4rem; }
.hp-bench .track { height: 1.1rem; border-radius: .3rem; background: color-mix(in srgb, currentColor 10%, transparent); }
.hp-bench .fill { display: block; height: 100%; width: var(--w); border-radius: .3rem; background: var(--c); }
.hp-bench .ms { text-align: right; font-variant-numeric: tabular-nums; }
.hp-bench .badge { display: inline-block; margin-top: .25rem; padding: .15rem .6rem; border-radius: 1rem; font-weight: 700; color: light-dark(#065f46, #a7f3d0); background: light-dark(#d1fae5, #064e3b); }
</style>
<div class="hp-bench" role="img" aria-label="テストの起動時間。変更前は 2,480 ミリ秒、変更後は 610 ミリ秒で、約 4.1 倍速い">
  <div class="row"><span>変更前</span><span class="track"><span class="fill" style="--w: 100%; --c: light-dark(#9ca3af, #6b7280)"></span></span><span class="ms">2,480 ms</span></div>
  <div class="row"><span>変更後</span><span class="track"><span class="fill" style="--w: 24.6%; --c: light-dark(#2563eb, #60a5fa)"></span></span><span class="ms">610 ms</span></div>
  <span class="badge">約 4.1 倍速い</span>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-bench { margin: 1rem 0; font-size: .85rem; }
.hp-bench .row { display: grid; grid-template-columns: 4rem 1fr 4.5rem; gap: .5rem; align-items: center; margin-bottom: .4rem; }
.hp-bench .track { height: 1.1rem; border-radius: .3rem; background: color-mix(in srgb, currentColor 10%, transparent); }
.hp-bench .fill { display: block; height: 100%; width: var(--w); border-radius: .3rem; background: var(--c); }
.hp-bench .ms { text-align: right; font-variant-numeric: tabular-nums; }
.hp-bench .badge { display: inline-block; margin-top: .25rem; padding: .15rem .6rem; border-radius: 1rem; font-weight: 700; color: light-dark(#065f46, #a7f3d0); background: light-dark(#d1fae5, #064e3b); }
</style>
<div class="hp-bench" role="img" aria-label="テストの起動時間。変更前は 2,480 ミリ秒、変更後は 610 ミリ秒で、約 4.1 倍速い">
  <div class="row"><span>変更前</span><span class="track"><span class="fill" style="--w: 100%; --c: light-dark(#9ca3af, #6b7280)"></span></span><span class="ms">2,480 ms</span></div>
  <div class="row"><span>変更後</span><span class="track"><span class="fill" style="--w: 24.6%; --c: light-dark(#2563eb, #60a5fa)"></span></span><span class="ms">610 ms</span></div>
  <span class="badge">約 4.1 倍速い</span>
</div>
```

</details>

スライドでは：CSS の棒グラフとドーナツは、文字も含めて大きさを自由に決められるので、スライドでも見やすいです。Mermaid のグラフは手早く描けますが、文字が小さくなりがちです。6.7 から 6.13 も CSS と SVG だけで描いているので、大きさを自由に決められます。

## 7. 時間

### 7.1. 縦のタイムライン

左に線を引き、出来事ごとに丸を置きます。年表や変更履歴に使えます。

<style>
.hp-timeline { list-style: none; margin: 1rem 0; padding: 0 0 0 1.5rem; border-left: 2px solid color-mix(in srgb, currentColor 40%, transparent); }
.hp-timeline li { position: relative; padding: 0 0 1rem .5rem; }
.hp-timeline li::before { content: ""; position: absolute; left: calc(-1.5rem - 7px); top: .45rem; width: 12px; height: 12px; border-radius: 50%; background: var(--c, #3b82f6); box-shadow: 0 0 0 3px var(--background, Canvas); }
.hp-timeline time { display: block; font-size: .85rem; opacity: .75; }
</style>
<ol class="hp-timeline" aria-label="プロジェクトの年表">
  <li><time>2024-04</time><b>構想</b>：小さく試す</li>
  <li><time>2025-01</time><b>公開</b>：最初の版を出す</li>
  <li style="--c: #f59e0b"><time>2025-09</time><b>移行</b>：基盤を入れ替える</li>
  <li style="--c: #10b981"><time>2026-12</time><b>現在</b>：毎週リリース</li>
</ol>

<details>
<summary>ソース</summary>

```html
<style>
.hp-timeline { list-style: none; margin: 1rem 0; padding: 0 0 0 1.5rem; border-left: 2px solid color-mix(in srgb, currentColor 40%, transparent); }
.hp-timeline li { position: relative; padding: 0 0 1rem .5rem; }
.hp-timeline li::before { content: ""; position: absolute; left: calc(-1.5rem - 7px); top: .45rem; width: 12px; height: 12px; border-radius: 50%; background: var(--c, #3b82f6); box-shadow: 0 0 0 3px var(--background, Canvas); }
.hp-timeline time { display: block; font-size: .85rem; opacity: .75; }
</style>
<ol class="hp-timeline" aria-label="プロジェクトの年表">
  <li><time>2024-04</time><b>構想</b>：小さく試す</li>
  <li><time>2025-01</time><b>公開</b>：最初の版を出す</li>
  <li style="--c: #f59e0b"><time>2025-09</time><b>移行</b>：基盤を入れ替える</li>
  <li style="--c: #10b981"><time>2026-12</time><b>現在</b>：毎週リリース</li>
</ol>
```

</details>

### 7.2. 横のロードマップ

grid の列を月に見立て、帯を `grid-column` で置きます。ガントチャートを簡単にしたものです。

<style>
.hp-road { display: grid; grid-template-columns: 3.5rem repeat(6, 1fr); gap: .35rem .25rem; margin: 1rem 0; font-size: .85rem; overflow-x: auto; }
.hp-road > span:not(.m, .task) { grid-column: 1; }
.hp-road .m { text-align: center; opacity: .75; }
.hp-road .task { padding: .2rem .15rem; border-radius: .35rem; background: color-mix(in srgb, var(--c) 25%, transparent); border-left: 4px solid var(--c); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
</style>
<div class="hp-road" role="img" aria-label="1月から6月のロードマップ。調査が1月から2月、開発が2月から5月、テストが4月から6月、公開が6月">
  <span></span><span class="m">1月</span><span class="m">2月</span><span class="m">3月</span><span class="m">4月</span><span class="m">5月</span><span class="m">6月</span>
  <span>調査</span><span class="task" style="grid-column: 2 / 4; --c: #8b5cf6">調査</span>
  <span>開発</span><span class="task" style="grid-column: 3 / 7; --c: #3b82f6">開発</span>
  <span>テスト</span><span class="task" style="grid-column: 5 / 8; --c: #f59e0b">テスト</span>
  <span>公開</span><span class="task" style="grid-column: 7 / 8; --c: #10b981">公開</span>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-road { display: grid; grid-template-columns: 3.5rem repeat(6, 1fr); gap: .35rem .25rem; margin: 1rem 0; font-size: .85rem; overflow-x: auto; }
.hp-road > span:not(.m, .task) { grid-column: 1; }
.hp-road .m { text-align: center; opacity: .75; }
.hp-road .task { padding: .2rem .15rem; border-radius: .35rem; background: color-mix(in srgb, var(--c) 25%, transparent); border-left: 4px solid var(--c); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
</style>
<div class="hp-road" role="img" aria-label="1月から6月のロードマップ。調査が1月から2月、開発が2月から5月、テストが4月から6月、公開が6月">
  <span></span><span class="m">1月</span><span class="m">2月</span><span class="m">3月</span><span class="m">4月</span><span class="m">5月</span><span class="m">6月</span>
  <span>調査</span><span class="task" style="grid-column: 2 / 4; --c: #8b5cf6">調査</span>
  <span>開発</span><span class="task" style="grid-column: 3 / 7; --c: #3b82f6">開発</span>
  <span>テスト</span><span class="task" style="grid-column: 5 / 8; --c: #f59e0b">テスト</span>
  <span>公開</span><span class="task" style="grid-column: 7 / 8; --c: #10b981">公開</span>
</div>
```

</details>

### 7.3. タイムライン、ガントチャート、Git のグラフ（Mermaid）

```mermaid
timeline
    title サイトの歩み
    2024 : ブログを始める
    2025 : スライドを載せる : 英語版を足す
    2026 : 自前のサイトに移す
```

<details>
<summary>ソース</summary>

```text
timeline
    title サイトの歩み
    2024 : ブログを始める
    2025 : スライドを載せる : 英語版を足す
    2026 : 自前のサイトに移す
```

</details>

```mermaid
gantt
    title リリース計画
    dateFormat YYYY-MM-DD
    todayMarker off
    section 準備
    調査       :done, a1, 2026-01-05, 10d
    設計       :active, a2, after a1, 7d
    section 開発
    実装       :b1, after a2, 20d
    テスト     :b2, after b1, 10d
    公開       :milestone, after b2, 0d
```

<details>
<summary>ソース</summary>

```text
gantt
    title リリース計画
    dateFormat YYYY-MM-DD
    todayMarker off
    section 準備
    調査       :done, a1, 2026-01-05, 10d
    設計       :active, a2, after a1, 7d
    section 開発
    実装       :b1, after a2, 20d
    テスト     :b2, after b1, 10d
    公開       :milestone, after b2, 0d
```

</details>

```mermaid
gitGraph
    commit id: "init"
    branch feature
    checkout feature
    commit id: "add"
    commit id: "fix"
    checkout main
    merge feature
    commit id: "release"
```

<details>
<summary>ソース</summary>

```text
gitGraph
    commit id: "init"
    branch feature
    checkout feature
    commit id: "add"
    commit id: "fix"
    checkout main
    merge feature
    commit id: "release"
```

</details>

### 7.4. カレンダーのヒートマップ

1 マスを 1 日にして、7 行の grid に週ごとに並べます。`grid-auto-flow: column` で縦に詰めていくのがこつです。

<style>
.hp-cal { display: grid; grid-template-rows: repeat(7, 1fr); grid-auto-flow: column; grid-auto-columns: 1fr; gap: 3px; width: min(100%, 16rem); margin: 1rem auto .25rem; }
.hp-cal i { aspect-ratio: 1; border-radius: 2px; background: color-mix(in srgb, #10b981 var(--p, 0%), color-mix(in srgb, currentColor 10%, transparent)); }
.hp-cal .l1 { --p: 30%; } .hp-cal .l2 { --p: 55%; } .hp-cal .l3 { --p: 80%; } .hp-cal .l4 { --p: 100%; }
.hp-cal-note { text-align: center; font-size: .85rem; margin: 0 0 1rem; }
</style>
<div class="hp-cal" role="img" aria-label="10週間の毎日の作業量を5段階の濃さで示したカレンダー"><i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><i class="l0"></i><i class="l2"></i><i class="l1"></i><i class="l3"></i><i class="l0"></i><i class="l4"></i><i class="l2"></i><i class="l1"></i><i class="l0"></i><i class="l3"></i><i class="l4"></i><i class="l1"></i><i class="l0"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><i class="l0"></i><i class="l3"></i><i class="l1"></i><i class="l2"></i><i class="l0"></i><i class="l4"></i><i class="l1"></i><i class="l3"></i><i class="l2"></i><i class="l0"></i><i class="l1"></i><i class="l0"></i><i class="l4"></i><i class="l2"></i><i class="l3"></i><i class="l1"></i><i class="l4"></i><i class="l0"></i><i class="l3"></i><i class="l2"></i><i class="l1"></i><i class="l4"></i><i class="l0"></i><i class="l2"></i><i class="l1"></i><i class="l3"></i><i class="l0"></i><i class="l4"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><i class="l0"></i><i class="l2"></i><i class="l1"></i><i class="l3"></i><i class="l0"></i><i class="l4"></i><i class="l2"></i><i class="l1"></i><i class="l0"></i><i class="l3"></i><i class="l4"></i><i class="l1"></i><i class="l0"></i></div>
<p class="hp-cal-note">10 週間の作業量（濃いほど多い）</p>

<details>
<summary>ソース</summary>

```html
<style>
.hp-cal { display: grid; grid-template-rows: repeat(7, 1fr); grid-auto-flow: column; grid-auto-columns: 1fr; gap: 3px; width: min(100%, 16rem); margin: 1rem auto .25rem; }
.hp-cal i { aspect-ratio: 1; border-radius: 2px; background: color-mix(in srgb, #10b981 var(--p, 0%), color-mix(in srgb, currentColor 10%, transparent)); }
.hp-cal .l1 { --p: 30%; } .hp-cal .l2 { --p: 55%; } .hp-cal .l3 { --p: 80%; } .hp-cal .l4 { --p: 100%; }
.hp-cal-note { text-align: center; font-size: .85rem; margin: 0 0 1rem; }
</style>
<div class="hp-cal" role="img" aria-label="10週間の毎日の作業量を5段階の濃さで示したカレンダー"><i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><i class="l0"></i><i class="l2"></i><i class="l1"></i><i class="l3"></i><i class="l0"></i><i class="l4"></i><i class="l2"></i><i class="l1"></i><i class="l0"></i><i class="l3"></i><i class="l4"></i><i class="l1"></i><i class="l0"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><i class="l0"></i><i class="l3"></i><i class="l1"></i><i class="l2"></i><i class="l0"></i><i class="l4"></i><i class="l1"></i><i class="l3"></i><i class="l2"></i><i class="l0"></i><i class="l1"></i><i class="l0"></i><i class="l4"></i><i class="l2"></i><i class="l3"></i><i class="l1"></i><i class="l4"></i><i class="l0"></i><i class="l3"></i><i class="l2"></i><i class="l1"></i><i class="l4"></i><i class="l0"></i><i class="l2"></i><i class="l1"></i><i class="l3"></i><i class="l0"></i><i class="l4"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><i class="l0"></i><i class="l2"></i><i class="l1"></i><i class="l3"></i><i class="l0"></i><i class="l4"></i><i class="l2"></i><i class="l1"></i><i class="l0"></i><i class="l3"></i><i class="l4"></i><i class="l1"></i><i class="l0"></i></div>
<p class="hp-cal-note">10 週間の作業量（濃いほど多い）</p>
```

</details>

スライドでは：タイムラインとロードマップは横長なので、スライドの横長の画面によく合います。

## 8. 表を図として見せる

Markdown の表も図の代わりになります。色や記号を足すと、ひと目で違いが分かる表になります。

### 8.1. 記号つきの比較表

<style>
.hp-compare { width: 100%; border-collapse: collapse; margin: 1rem 0; text-align: center; }
.hp-compare th, .hp-compare td { padding: .4rem .5rem; border-bottom: 1px solid color-mix(in srgb, currentColor 25%, transparent); }
.hp-compare th:first-child, .hp-compare td:first-child { text-align: left; }
.hp-compare .yes { color: #10b981; font-weight: 700; }
.hp-compare .no { color: #ef4444; font-weight: 700; }
.hp-compare .mid { color: #f59e0b; font-weight: 700; }
.hp-compare tbody tr:hover { background: color-mix(in srgb, currentColor 6%, transparent); }
</style>
<table class="hp-compare">
  <thead><tr><th>描き方</th><th>手軽さ</th><th>見た目の自由度</th><th>データから描く</th></tr></thead>
  <tbody>
    <tr><td>HTML と CSS</td><td class="mid">△</td><td class="yes">◎</td><td class="mid">△</td></tr>
    <tr><td>SVG</td><td class="no">×</td><td class="yes">◎</td><td class="mid">△</td></tr>
    <tr><td>Mermaid</td><td class="yes">◎</td><td class="no">×</td><td class="yes">○</td></tr>
  </tbody>
</table>

<details>
<summary>ソース</summary>

```html
<style>
.hp-compare { width: 100%; border-collapse: collapse; margin: 1rem 0; text-align: center; }
.hp-compare th, .hp-compare td { padding: .4rem .5rem; border-bottom: 1px solid color-mix(in srgb, currentColor 25%, transparent); }
.hp-compare th:first-child, .hp-compare td:first-child { text-align: left; }
.hp-compare .yes { color: #10b981; font-weight: 700; }
.hp-compare .no { color: #ef4444; font-weight: 700; }
.hp-compare .mid { color: #f59e0b; font-weight: 700; }
.hp-compare tbody tr:hover { background: color-mix(in srgb, currentColor 6%, transparent); }
</style>
<table class="hp-compare">
  <thead><tr><th>描き方</th><th>手軽さ</th><th>見た目の自由度</th><th>データから描く</th></tr></thead>
  <tbody>
    <tr><td>HTML と CSS</td><td class="mid">△</td><td class="yes">◎</td><td class="mid">△</td></tr>
    <tr><td>SVG</td><td class="no">×</td><td class="yes">◎</td><td class="mid">△</td></tr>
    <tr><td>Mermaid</td><td class="yes">◎</td><td class="no">×</td><td class="yes">○</td></tr>
  </tbody>
</table>
```

</details>

### 8.2. ヒートマップ

マスの濃さで量を表します。濃さは CSS 変数で渡し、`color-mix()` の割合に使います。

<style>
.hp-heat { display: grid; grid-template-columns: max-content repeat(7, 1.6rem); gap: 3px; margin: 1rem 0; font-size: .75rem; align-items: center; }
.hp-heat i { aspect-ratio: 1; border-radius: 3px; background: color-mix(in srgb, #10b981 calc(var(--v) * 1%), color-mix(in srgb, currentColor 8%, transparent)); }
.hp-heat .d { text-align: center; opacity: .75; }
</style>
<div class="hp-heat" role="img" aria-label="3週分の曜日ごとのコミット量。平日に多く、週末は少ない">
  <span></span><span class="d">月</span><span class="d">火</span><span class="d">水</span><span class="d">木</span><span class="d">金</span><span class="d">土</span><span class="d">日</span>
  <span>1週</span><i style="--v:60"></i><i style="--v:80"></i><i style="--v:40"></i><i style="--v:90"></i><i style="--v:70"></i><i style="--v:10"></i><i style="--v:0"></i>
  <span>2週</span><i style="--v:30"></i><i style="--v:100"></i><i style="--v:85"></i><i style="--v:50"></i><i style="--v:60"></i><i style="--v:20"></i><i style="--v:5"></i>
  <span>3週</span><i style="--v:75"></i><i style="--v:45"></i><i style="--v:95"></i><i style="--v:65"></i><i style="--v:35"></i><i style="--v:0"></i><i style="--v:15"></i>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-heat { display: grid; grid-template-columns: max-content repeat(7, 1.6rem); gap: 3px; margin: 1rem 0; font-size: .75rem; align-items: center; }
.hp-heat i { aspect-ratio: 1; border-radius: 3px; background: color-mix(in srgb, #10b981 calc(var(--v) * 1%), color-mix(in srgb, currentColor 8%, transparent)); }
.hp-heat .d { text-align: center; opacity: .75; }
</style>
<div class="hp-heat" role="img" aria-label="3週分の曜日ごとのコミット量。平日に多く、週末は少ない">
  <span></span><span class="d">月</span><span class="d">火</span><span class="d">水</span><span class="d">木</span><span class="d">金</span><span class="d">土</span><span class="d">日</span>
  <span>1週</span><i style="--v:60"></i><i style="--v:80"></i><i style="--v:40"></i><i style="--v:90"></i><i style="--v:70"></i><i style="--v:10"></i><i style="--v:0"></i>
  <span>2週</span><i style="--v:30"></i><i style="--v:100"></i><i style="--v:85"></i><i style="--v:50"></i><i style="--v:60"></i><i style="--v:20"></i><i style="--v:5"></i>
  <span>3週</span><i style="--v:75"></i><i style="--v:45"></i><i style="--v:95"></i><i style="--v:65"></i><i style="--v:35"></i><i style="--v:0"></i><i style="--v:15"></i>
</div>
```

</details>

### 8.3. ビフォー・アフター

二つを左右に並べて比べます。狭い画面では上下に並びます。

<style>
.hp-ba { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: .75rem; margin: 1rem 0; }
.hp-ba > div { border-radius: .5rem; padding: .75rem 1rem; border: 2px solid var(--c); background: color-mix(in srgb, var(--c) 10%, transparent); }
.hp-ba h4 { margin: 0 0 .25rem; color: var(--c); }
.hp-ba ul { margin: 0; padding-left: 1.2rem; }
</style>
<div class="hp-ba">
  <div style="--c: #ef4444"><h4>Before</h4><ul><li>手作業でデプロイ</li><li>1 回 30 分</li><li>手順書が古い</li></ul></div>
  <div style="--c: #10b981"><h4>After</h4><ul><li>マージで自動デプロイ</li><li>1 回 3 分</li><li>手順はコードそのもの</li></ul></div>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-ba { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: .75rem; margin: 1rem 0; }
.hp-ba > div { border-radius: .5rem; padding: .75rem 1rem; border: 2px solid var(--c); background: color-mix(in srgb, var(--c) 10%, transparent); }
.hp-ba h4 { margin: 0 0 .25rem; color: var(--c); }
.hp-ba ul { margin: 0; padding-left: 1.2rem; }
</style>
<div class="hp-ba">
  <div style="--c: #ef4444"><h4>Before</h4><ul><li>手作業でデプロイ</li><li>1 回 30 分</li><li>手順書が古い</li></ul></div>
  <div style="--c: #10b981"><h4>After</h4><ul><li>マージで自動デプロイ</li><li>1 回 3 分</li><li>手順はコードそのもの</li></ul></div>
</div>
```

</details>

### 8.4. 行と列が光る比較表

おすすめの列に色を付け、列の幅も決めた比較表です。行にマウスを乗せるとその行が、見出しにマウスを乗せるか Tab キーで選ぶとその列が光ります。

<style>
.hp-cmp { width: 100%; margin: 1rem 0; border-collapse: collapse; font-size: .85rem; }
.hp-cmp th, .hp-cmp td { padding: .45rem .5rem; border: 1px solid color-mix(in srgb, currentColor 25%, transparent); text-align: center; }
.hp-cmp thead th { background: color-mix(in srgb, #3b82f6 25%, transparent); }
.hp-cmp th:first-child, .hp-cmp td:first-child { text-align: left; }
.hp-cmp .rec { background: color-mix(in srgb, #10b981 14%, transparent); }
.hp-cmp thead th[tabindex] { cursor: pointer; }
.hp-cmp tbody tr:hover td, .hp-cmp tbody tr:hover th { background: color-mix(in srgb, #f59e0b 22%, transparent); }
.hp-cmp:has(thead th:nth-child(2):is(:hover, :focus)) :is(td, th):nth-child(2),
.hp-cmp:has(thead th:nth-child(3):is(:hover, :focus)) :is(td, th):nth-child(3),
.hp-cmp:has(thead th:nth-child(4):is(:hover, :focus)) :is(td, th):nth-child(4) { background: color-mix(in srgb, #f59e0b 22%, transparent); }
</style>
<table class="hp-cmp">
  <colgroup><col style="width: 28%"><col style="width: 24%"><col style="width: 24%"><col style="width: 24%"></colgroup>
  <thead><tr><th>観点</th><th tabindex="0" class="rec">静的サイト</th><th tabindex="0">SSR</th><th tabindex="0">SPA</th></tr></thead>
  <tbody>
    <tr><th scope="row">初回の表示</th><td class="rec">◎</td><td>○</td><td>△</td></tr>
    <tr><th scope="row">サーバー費用</th><td class="rec">◎</td><td>△</td><td>○</td></tr>
    <tr><th scope="row">更新の反映</th><td class="rec">△</td><td>◎</td><td>◎</td></tr>
  </tbody>
</table>

<details>
<summary>ソース</summary>

```html
<style>
.hp-cmp { width: 100%; margin: 1rem 0; border-collapse: collapse; font-size: .85rem; }
.hp-cmp th, .hp-cmp td { padding: .45rem .5rem; border: 1px solid color-mix(in srgb, currentColor 25%, transparent); text-align: center; }
.hp-cmp thead th { background: color-mix(in srgb, #3b82f6 25%, transparent); }
.hp-cmp th:first-child, .hp-cmp td:first-child { text-align: left; }
.hp-cmp .rec { background: color-mix(in srgb, #10b981 14%, transparent); }
.hp-cmp thead th[tabindex] { cursor: pointer; }
.hp-cmp tbody tr:hover td, .hp-cmp tbody tr:hover th { background: color-mix(in srgb, #f59e0b 22%, transparent); }
.hp-cmp:has(thead th:nth-child(2):is(:hover, :focus)) :is(td, th):nth-child(2),
.hp-cmp:has(thead th:nth-child(3):is(:hover, :focus)) :is(td, th):nth-child(3),
.hp-cmp:has(thead th:nth-child(4):is(:hover, :focus)) :is(td, th):nth-child(4) { background: color-mix(in srgb, #f59e0b 22%, transparent); }
</style>
<table class="hp-cmp">
  <colgroup><col style="width: 28%"><col style="width: 24%"><col style="width: 24%"><col style="width: 24%"></colgroup>
  <thead><tr><th>観点</th><th tabindex="0" class="rec">静的サイト</th><th tabindex="0">SSR</th><th tabindex="0">SPA</th></tr></thead>
  <tbody>
    <tr><th scope="row">初回の表示</th><td class="rec">◎</td><td>○</td><td>△</td></tr>
    <tr><th scope="row">サーバー費用</th><td class="rec">◎</td><td>△</td><td>○</td></tr>
    <tr><th scope="row">更新の反映</th><td class="rec">△</td><td>◎</td><td>◎</td></tr>
  </tbody>
</table>
```

</details>

スライドでは：比較表は行を 3〜5 行に絞ると、スライドでも読めます。8.4 の表も、スライドでは光らない状態で見せることになります。ビフォー・アフターはスライド 1 枚で伝える形としてよく使います。

## 9. 強調と注釈

### 9.1. 注意書きの箱

「メモ」「注意」「危険」を色で分けます。左の太線とアイコンで種類が分かります。

<style>
.hp-callout { margin: 1rem 0; padding: .6rem 1rem .6rem .9rem; border-left: 5px solid var(--c); border-radius: .35rem; background: color-mix(in srgb, var(--c) 12%, transparent); }
.hp-callout b { color: var(--c); }
.hp-callout b::before { content: var(--i); margin-right: .35rem; }
</style>
<div class="hp-callout" style="--c: #3b82f6; --i: 'ℹ️'"><b>メモ</b>　設定はあとから変えられます。</div>
<div class="hp-callout" style="--c: #f59e0b; --i: '⚠️'"><b>注意</b>　このコマンドは時間がかかります。</div>
<div class="hp-callout" style="--c: #ef4444; --i: '⛔'"><b>危険</b>　本番のデータが消えます。</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-callout { margin: 1rem 0; padding: .6rem 1rem .6rem .9rem; border-left: 5px solid var(--c); border-radius: .35rem; background: color-mix(in srgb, var(--c) 12%, transparent); }
.hp-callout b { color: var(--c); }
.hp-callout b::before { content: var(--i); margin-right: .35rem; }
</style>
<div class="hp-callout" style="--c: #3b82f6; --i: 'ℹ️'"><b>メモ</b>　設定はあとから変えられます。</div>
<div class="hp-callout" style="--c: #f59e0b; --i: '⚠️'"><b>注意</b>　このコマンドは時間がかかります。</div>
<div class="hp-callout" style="--c: #ef4444; --i: '⛔'"><b>危険</b>　本番のデータが消えます。</div>
```

</details>

### 9.2. バッジとキー

状態のラベルやキーボードのキーを、文中に小さく描きます。`<kbd>` は HTML にある要素です。

<style>
.hp-inline .badge { display: inline-block; padding: 0 .5rem; border-radius: 999px; font-size: .8rem; font-weight: 700; color: var(--c); border: 1px solid var(--c); background: color-mix(in srgb, var(--c) 12%, transparent); }
.hp-inline kbd { display: inline-block; padding: 0 .4rem; border: 1px solid color-mix(in srgb, currentColor 40%, transparent); border-bottom-width: 3px; border-radius: .3rem; font: .85rem ui-monospace, monospace; }
</style>
<p class="hp-inline">状態は <span class="badge" style="--c: #10b981">passing</span> <span class="badge" style="--c: #ef4444">failing</span> <span class="badge" style="--c: #a3a3a3">skipped</span> の三つです。保存は <kbd>Ctrl</kbd> + <kbd>S</kbd> です。</p>

<details>
<summary>ソース</summary>

```html
<style>
.hp-inline .badge { display: inline-block; padding: 0 .5rem; border-radius: 999px; font-size: .8rem; font-weight: 700; color: var(--c); border: 1px solid var(--c); background: color-mix(in srgb, var(--c) 12%, transparent); }
.hp-inline kbd { display: inline-block; padding: 0 .4rem; border: 1px solid color-mix(in srgb, currentColor 40%, transparent); border-bottom-width: 3px; border-radius: .3rem; font: .85rem ui-monospace, monospace; }
</style>
<p class="hp-inline">状態は <span class="badge" style="--c: #10b981">passing</span> <span class="badge" style="--c: #ef4444">failing</span> <span class="badge" style="--c: #a3a3a3">skipped</span> の三つです。保存は <kbd>Ctrl</kbd> + <kbd>S</kbd> です。</p>
```

</details>

### 9.3. 図の上に番号を打つ

画面の絵の上に丸数字を重ね、下で説明します。`position: absolute` と `%` で位置を決めるので、幅が変わってもずれません。

<style>
.hp-pins { position: relative; max-width: 28rem; margin: 1rem auto; aspect-ratio: 16 / 9; border: 2px solid currentColor; border-radius: .5rem; background: color-mix(in srgb, currentColor 5%, transparent); }
.hp-pins .bar { position: absolute; inset: 0 0 auto 0; height: 14%; border-bottom: 2px solid currentColor; }
.hp-pins .side { position: absolute; top: 14%; bottom: 0; left: 0; width: 25%; border-right: 2px solid currentColor; }
.hp-pins .pin { position: absolute; left: var(--x); top: var(--y); translate: -50% -50%; width: 1.6rem; height: 1.6rem; border-radius: 50%; display: grid; place-items: center; background: #ef4444; color: #fff; font-weight: 700; font-size: .85rem; }
</style>
<div class="hp-pins" role="img" aria-label="画面の模式図。1 は上のメニュー、2 は左のサイドバー、3 は本文">
  <div class="bar"></div><div class="side"></div>
  <span class="pin" style="--x: 50%; --y: 7%">1</span>
  <span class="pin" style="--x: 12.5%; --y: 55%">2</span>
  <span class="pin" style="--x: 62%; --y: 55%">3</span>
</div>
<ol>
  <li>メニュー：ページを切り替える</li>
  <li>サイドバー：目次</li>
  <li>本文</li>
</ol>

<details>
<summary>ソース</summary>

```html
<style>
.hp-pins { position: relative; max-width: 28rem; margin: 1rem auto; aspect-ratio: 16 / 9; border: 2px solid currentColor; border-radius: .5rem; background: color-mix(in srgb, currentColor 5%, transparent); }
.hp-pins .bar { position: absolute; inset: 0 0 auto 0; height: 14%; border-bottom: 2px solid currentColor; }
.hp-pins .side { position: absolute; top: 14%; bottom: 0; left: 0; width: 25%; border-right: 2px solid currentColor; }
.hp-pins .pin { position: absolute; left: var(--x); top: var(--y); translate: -50% -50%; width: 1.6rem; height: 1.6rem; border-radius: 50%; display: grid; place-items: center; background: #ef4444; color: #fff; font-weight: 700; font-size: .85rem; }
</style>
<div class="hp-pins" role="img" aria-label="画面の模式図。1 は上のメニュー、2 は左のサイドバー、3 は本文">
  <div class="bar"></div><div class="side"></div>
  <span class="pin" style="--x: 50%; --y: 7%">1</span>
  <span class="pin" style="--x: 12.5%; --y: 55%">2</span>
  <span class="pin" style="--x: 62%; --y: 55%">3</span>
</div>
<ol>
  <li>メニュー：ページを切り替える</li>
  <li>サイドバー：目次</li>
  <li>本文</li>
</ol>
```

</details>

### 9.4. 差分の強調

追加と削除の行に色を付けます。コードの変更点を説明するときに使います。

<style>
.hp-diff { margin: 1rem 0; padding: .5rem 0; border-radius: .5rem; background: color-mix(in srgb, currentColor 5%, transparent); font: .85rem/1.6 ui-monospace, monospace; overflow-x: auto; }
.hp-diff div { padding: 0 1rem; white-space: pre; }
.hp-diff .add { background: color-mix(in srgb, #10b981 20%, transparent); }
.hp-diff .del { background: color-mix(in srgb, #ef4444 20%, transparent); }
.hp-diff .add::before { content: "+ "; }
.hp-diff .del::before { content: "- "; }
.hp-diff .ctx::before { content: "  "; }
</style>
<div class="hp-diff" role="img" aria-label="timeout を 30 から 60 に変えた差分">
  <div class="ctx">retry: 3</div>
  <div class="del">timeout: 30</div>
  <div class="add">timeout: 60</div>
  <div class="ctx">log: info</div>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-diff { margin: 1rem 0; padding: .5rem 0; border-radius: .5rem; background: color-mix(in srgb, currentColor 5%, transparent); font: .85rem/1.6 ui-monospace, monospace; overflow-x: auto; }
.hp-diff div { padding: 0 1rem; white-space: pre; }
.hp-diff .add { background: color-mix(in srgb, #10b981 20%, transparent); }
.hp-diff .del { background: color-mix(in srgb, #ef4444 20%, transparent); }
.hp-diff .add::before { content: "+ "; }
.hp-diff .del::before { content: "- "; }
.hp-diff .ctx::before { content: "  "; }
</style>
<div class="hp-diff" role="img" aria-label="timeout を 30 から 60 に変えた差分">
  <div class="ctx">retry: 3</div>
  <div class="del">timeout: 30</div>
  <div class="add">timeout: 60</div>
  <div class="ctx">log: info</div>
</div>
```

</details>

### 9.5. 蛍光ペンの線

文の一部に、下半分だけ色を引きます。`linear-gradient()` で背景の下 4 割を塗っています。

<style>
.hp-marker mark { color: inherit; background: linear-gradient(transparent 60%, color-mix(in srgb, #facc15 55%, transparent) 60%); }
</style>
<p class="hp-marker">設定は 1 ファイルだけです。<mark>ほかのファイルは書き換えません</mark>。</p>

<details>
<summary>ソース</summary>

```html
<style>
.hp-marker mark { color: inherit; background: linear-gradient(transparent 60%, color-mix(in srgb, #facc15 55%, transparent) 60%); }
</style>
<p class="hp-marker">設定は 1 ファイルだけです。<mark>ほかのファイルは書き換えません</mark>。</p>
```

</details>

### 9.6. 数式

数式は MathML で書けます。いまの主なブラウザなら `<math>` 要素をそのまま表示できます。

<math display="block" class="hp-math" aria-label="x は、2a 分の、マイナス b プラスマイナス ルート b の2乗 マイナス 4ac">
  <mi>x</mi><mo>=</mo>
  <mfrac>
    <mrow><mo>−</mo><mi>b</mi><mo>±</mo><msqrt><msup><mi>b</mi><mn>2</mn></msup><mo>−</mo><mn>4</mn><mi>a</mi><mi>c</mi></msqrt></mrow>
    <mrow><mn>2</mn><mi>a</mi></mrow>
  </mfrac>
</math>

<details>
<summary>ソース</summary>

```html
<math display="block" class="hp-math" aria-label="x は、2a 分の、マイナス b プラスマイナス ルート b の2乗 マイナス 4ac">
  <mi>x</mi><mo>=</mo>
  <mfrac>
    <mrow><mo>−</mo><mi>b</mi><mo>±</mo><msqrt><msup><mi>b</mi><mn>2</mn></msup><mo>−</mo><mn>4</mn><mi>a</mi><mi>c</mi></msqrt></mrow>
    <mrow><mn>2</mn><mi>a</mi></mrow>
  </mfrac>
</math>
```

</details>

### 9.7. 曲線に沿った文字

SVG の `textPath` を使うと、文字を線に沿って並べられます。矢印に名前を付けるときに便利です。

<style>
.hp-curve { display: block; width: min(100%, 26rem); margin: 1rem auto; }
.hp-curve .line { fill: none; stroke: currentColor; stroke-width: 2; }
.hp-curve marker path { fill: currentColor; stroke: none; }
.hp-curve text { fill: currentColor; font-size: 14px; }
.hp-curve rect { fill: color-mix(in srgb, #8b5cf6 18%, transparent); stroke: #8b5cf6; stroke-width: 2; }
</style>
<svg class="hp-curve" viewBox="0 0 320 150" role="img" aria-label="アプリから API へ、上に弧を描く矢印。矢印に沿って「リクエストを送る」と書いてある">
  <defs>
    <marker id="hp-curve-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker>
    <path id="hp-curve-path" d="M60 100 Q160 0 260 100"/>
  </defs>
  <rect x="10" y="100" width="100" height="36" rx="8"/><text x="60" y="123" text-anchor="middle">アプリ</text>
  <rect x="210" y="100" width="100" height="36" rx="8"/><text x="260" y="123" text-anchor="middle">API</text>
  <use href="#hp-curve-path" class="line" marker-end="url(#hp-curve-head)"/>
  <text dy="-6"><textPath href="#hp-curve-path" startOffset="50%" text-anchor="middle">リクエストを送る</textPath></text>
</svg>

<details>
<summary>ソース</summary>

```html
<style>
.hp-curve { display: block; width: min(100%, 26rem); margin: 1rem auto; }
.hp-curve .line { fill: none; stroke: currentColor; stroke-width: 2; }
.hp-curve marker path { fill: currentColor; stroke: none; }
.hp-curve text { fill: currentColor; font-size: 14px; }
.hp-curve rect { fill: color-mix(in srgb, #8b5cf6 18%, transparent); stroke: #8b5cf6; stroke-width: 2; }
</style>
<svg class="hp-curve" viewBox="0 0 320 150" role="img" aria-label="アプリから API へ、上に弧を描く矢印。矢印に沿って「リクエストを送る」と書いてある">
  <defs>
    <marker id="hp-curve-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker>
    <path id="hp-curve-path" d="M60 100 Q160 0 260 100"/>
  </defs>
  <rect x="10" y="100" width="100" height="36" rx="8"/><text x="60" y="123" text-anchor="middle">アプリ</text>
  <rect x="210" y="100" width="100" height="36" rx="8"/><text x="260" y="123" text-anchor="middle">API</text>
  <use href="#hp-curve-path" class="line" marker-end="url(#hp-curve-head)"/>
  <text dy="-6"><textPath href="#hp-curve-path" startOffset="50%" text-anchor="middle">リクエストを送る</textPath></text>
</svg>
```

</details>

スライドでは：注意書きとバッジはそのまま使えます。`<img>` を `.hp-pins` の中に置けば、番号を打つ図はスクリーンショットの上に重ねても使えます。数式は Slidev なら KaTeX が入っているので `$...$` でも書けます。

## 10. レイアウト

図というより「見せ方」ですが、記事やスライドの印象を大きく変えます。

### 10.1. カードのグリッド

並べる数が変わっても、`auto-fit` が幅に合わせて列の数を決めます。

<style>
.hp-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr)); gap: .75rem; margin: 1rem 0; }
.hp-cards div { padding: .75rem; border-radius: .5rem; border: 1px solid color-mix(in srgb, currentColor 25%, transparent); border-top: 4px solid var(--c); }
.hp-cards b { display: block; }
.hp-cards small { opacity: .75; }
</style>
<div class="hp-cards">
  <div style="--c: #3b82f6"><b>速い</b><small>ビルドは 10 秒</small></div>
  <div style="--c: #10b981"><b>安全</b><small>権限は最小</small></div>
  <div style="--c: #f59e0b"><b>簡単</b><small>設定は 1 ファイル</small></div>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr)); gap: .75rem; margin: 1rem 0; }
.hp-cards div { padding: .75rem; border-radius: .5rem; border: 1px solid color-mix(in srgb, currentColor 25%, transparent); border-top: 4px solid var(--c); }
.hp-cards b { display: block; }
.hp-cards small { opacity: .75; }
</style>
<div class="hp-cards">
  <div style="--c: #3b82f6"><b>速い</b><small>ビルドは 10 秒</small></div>
  <div style="--c: #10b981"><b>安全</b><small>権限は最小</small></div>
  <div style="--c: #f59e0b"><b>簡単</b><small>設定は 1 ファイル</small></div>
</div>
```

</details>

### 10.2. ターミナルの窓

コマンドと出力を、窓の形で見せます。

<style>
.hp-term { margin: 1rem 0; border-radius: .5rem; overflow: hidden; background: #1e1e1e; color: #e5e5e5; font: .85rem/1.6 ui-monospace, monospace; }
.hp-term .top { display: flex; gap: .4rem; padding: .5rem .75rem; background: #333; }
.hp-term .top i { width: .7rem; height: .7rem; border-radius: 50%; background: var(--c); }
.hp-term pre { margin: 0; padding: .75rem 1rem; background: none; color: inherit; overflow-x: auto; }
.hp-term .p { color: #10b981; }
.hp-term .dim { color: #a3a3a3; }
</style>
<div class="hp-term" role="img" aria-label="ターミナルで pnpm build を実行して成功した画面">
  <div class="top"><i style="--c: #ef4444"></i><i style="--c: #f59e0b"></i><i style="--c: #10b981"></i></div>
  <pre><span class="p">$</span> pnpm build
<span class="dim">building 42 pages...</span>
done in 8.1s</pre>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-term { margin: 1rem 0; border-radius: .5rem; overflow: hidden; background: #1e1e1e; color: #e5e5e5; font: .85rem/1.6 ui-monospace, monospace; }
.hp-term .top { display: flex; gap: .4rem; padding: .5rem .75rem; background: #333; }
.hp-term .top i { width: .7rem; height: .7rem; border-radius: 50%; background: var(--c); }
.hp-term pre { margin: 0; padding: .75rem 1rem; background: none; color: inherit; overflow-x: auto; }
.hp-term .p { color: #10b981; }
.hp-term .dim { color: #a3a3a3; }
</style>
<div class="hp-term" role="img" aria-label="ターミナルで pnpm build を実行して成功した画面">
  <div class="top"><i style="--c: #ef4444"></i><i style="--c: #f59e0b"></i><i style="--c: #10b981"></i></div>
  <pre><span class="p">$</span> pnpm build
<span class="dim">building 42 pages...</span>
done in 8.1s</pre>
</div>
```

</details>

### 10.3. ブラウザの窓

アドレスバーの付いた枠で、画面の模式図を囲みます。

<style>
.hp-browser { margin: 1rem 0; border: 1px solid color-mix(in srgb, currentColor 30%, transparent); border-radius: .5rem; overflow: hidden; }
.hp-browser .top { display: flex; align-items: center; gap: .5rem; padding: .4rem .75rem; background: color-mix(in srgb, currentColor 8%, transparent); }
.hp-browser .url { flex: 1; padding: .1rem .75rem; border-radius: 999px; background: color-mix(in srgb, currentColor 8%, transparent); font-size: .8rem; opacity: .85; }
.hp-browser .body { padding: 1rem; display: grid; gap: .5rem; }
.hp-browser .body i { height: .7rem; border-radius: .25rem; background: color-mix(in srgb, currentColor 15%, transparent); }
.hp-browser .body i:first-child { width: 60%; height: 1.2rem; }
</style>
<div class="hp-browser" role="img" aria-label="ブラウザで example.com を開いた画面の模式図">
  <div class="top"><span>← →</span><span class="url">https://example.com/</span></div>
  <div class="body"><i></i><i></i><i></i><i style="width: 80%"></i></div>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-browser { margin: 1rem 0; border: 1px solid color-mix(in srgb, currentColor 30%, transparent); border-radius: .5rem; overflow: hidden; }
.hp-browser .top { display: flex; align-items: center; gap: .5rem; padding: .4rem .75rem; background: color-mix(in srgb, currentColor 8%, transparent); }
.hp-browser .url { flex: 1; padding: .1rem .75rem; border-radius: 999px; background: color-mix(in srgb, currentColor 8%, transparent); font-size: .8rem; opacity: .85; }
.hp-browser .body { padding: 1rem; display: grid; gap: .5rem; }
.hp-browser .body i { height: .7rem; border-radius: .25rem; background: color-mix(in srgb, currentColor 15%, transparent); }
.hp-browser .body i:first-child { width: 60%; height: 1.2rem; }
</style>
<div class="hp-browser" role="img" aria-label="ブラウザで example.com を開いた画面の模式図">
  <div class="top"><span>← →</span><span class="url">https://example.com/</span></div>
  <div class="body"><i></i><i></i><i></i><i style="width: 80%"></i></div>
</div>
```

</details>

### 10.4. チャットの吹き出し

会話の例を見せるときに使います。自分の発言を右に寄せます。

<style>
.hp-chat { display: grid; gap: .5rem; margin: 1rem 0; }
.hp-chat p { margin: 0; max-width: 75%; padding: .5rem .8rem; border-radius: 1rem; background: color-mix(in srgb, currentColor 8%, transparent); }
.hp-chat .me { justify-self: end; background: #3b82f6; color: #fff; border-bottom-right-radius: .25rem; }
.hp-chat .you { border-bottom-left-radius: .25rem; }
</style>
<div class="hp-chat" role="img" aria-label="ビルドが落ちたので再実行を頼む会話">
  <p class="you">ビルドが落ちています</p>
  <p class="me">再実行してみます</p>
  <p class="you">通りました、ありがとう</p>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-chat { display: grid; gap: .5rem; margin: 1rem 0; }
.hp-chat p { margin: 0; max-width: 75%; padding: .5rem .8rem; border-radius: 1rem; background: color-mix(in srgb, currentColor 8%, transparent); }
.hp-chat .me { justify-self: end; background: #3b82f6; color: #fff; border-bottom-right-radius: .25rem; }
.hp-chat .you { border-bottom-left-radius: .25rem; }
</style>
<div class="hp-chat" role="img" aria-label="ビルドが落ちたので再実行を頼む会話">
  <p class="you">ビルドが落ちています</p>
  <p class="me">再実行してみます</p>
  <p class="you">通りました、ありがとう</p>
</div>
```

</details>

### 10.5. 二段組み

文章と図を左右に並べます。列の幅を `3fr 2fr` の比で決めているので、スマートフォンの幅でも二段のままです。

<style>
.hp-two { display: grid; grid-template-columns: 3fr 2fr; gap: 1rem; align-items: center; margin: 1rem 0; }
.hp-two .fig { aspect-ratio: 4 / 3; border-radius: .5rem; display: grid; place-items: center; font-size: 3rem; background: color-mix(in srgb, #8b5cf6 15%, transparent); }
.hp-two p { margin: 0; }
</style>
<div class="hp-two">
  <p>左に説明、右に図を置きます。スライドでは、この形がいちばん使いやすい組み方です。</p>
  <div class="fig" role="img" aria-label="ロケットの絵文字">🚀</div>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-two { display: grid; grid-template-columns: 3fr 2fr; gap: 1rem; align-items: center; margin: 1rem 0; }
.hp-two .fig { aspect-ratio: 4 / 3; border-radius: .5rem; display: grid; place-items: center; font-size: 3rem; background: color-mix(in srgb, #8b5cf6 15%, transparent); }
.hp-two p { margin: 0; }
</style>
<div class="hp-two">
  <p>左に説明、右に図を置きます。スライドでは、この形がいちばん使いやすい組み方です。</p>
  <div class="fig" role="img" aria-label="ロケットの絵文字">🚀</div>
</div>
```

</details>

### 10.6. 記号で描くテキストの図

`<pre>` に記号を並べると、等幅フォントのまま図になります。このサイトでは `┌` や `─` のような罫線の文字の幅がそろわず、線がずれたので、`+`、`-`、`|` で描き、箱の中も英数字にしています。

<style>
.hp-ascii { overflow-x: auto; padding: .75rem 1rem; border-radius: .5rem; background: color-mix(in srgb, currentColor 6%, transparent); line-height: 1.25; font-size: .85rem; }
</style>
<pre class="hp-ascii" role="img" aria-label="browser から api、api から db へ矢印がつながる図">
+---------+     +---------+     +---------+
| browser | --> |   api   | --> |   db    |
+---------+     +---------+     +---------+
</pre>

<details>
<summary>ソース</summary>

```html
<style>
.hp-ascii { overflow-x: auto; padding: .75rem 1rem; border-radius: .5rem; background: color-mix(in srgb, currentColor 6%, transparent); line-height: 1.25; font-size: .85rem; }
</style>
<pre class="hp-ascii" role="img" aria-label="browser から api、api から db へ矢印がつながる図">
+---------+     +---------+     +---------+
| browser | --> |   api   | --> |   db    |
+---------+     +---------+     +---------+
</pre>
```

</details>

### 10.7. 数字を大きく見せるカード

伝えたい数字を大きく置き、その下に短い説明を付けます。スライドの 1 枚目によく使う形です。

<style>
.hp-kpi { display: grid; grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr)); gap: .75rem; margin: 1rem 0; }
.hp-kpi div { padding: .75rem 1rem; border-radius: .5rem; background: color-mix(in srgb, currentColor 6%, transparent); }
.hp-kpi b { display: block; font-size: 2rem; line-height: 1.2; color: #3b82f6; }
.hp-kpi small { opacity: .8; }
</style>
<div class="hp-kpi" role="img" aria-label="ビルド時間はマイナス62%、記事は48本、デプロイは1日3回">
  <div><b>−62%</b><small>ビルド時間</small></div>
  <div><b>48</b><small>公開した記事</small></div>
  <div><b>3 回/日</b><small>デプロイ</small></div>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-kpi { display: grid; grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr)); gap: .75rem; margin: 1rem 0; }
.hp-kpi div { padding: .75rem 1rem; border-radius: .5rem; background: color-mix(in srgb, currentColor 6%, transparent); }
.hp-kpi b { display: block; font-size: 2rem; line-height: 1.2; color: #3b82f6; }
.hp-kpi small { opacity: .8; }
</style>
<div class="hp-kpi" role="img" aria-label="ビルド時間はマイナス62%、記事は48本、デプロイは1日3回">
  <div><b>−62%</b><small>ビルド時間</small></div>
  <div><b>48</b><small>公開した記事</small></div>
  <div><b>3 回/日</b><small>デプロイ</small></div>
</div>
```

</details>

### 10.8. 付箋のボード

ふりかえりの KPT のように、列ごとに付箋を貼った形にします。少し傾けると付箋らしく見えます。

<style>
.hp-kpt { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .5rem; margin: 1rem 0; font-size: .85rem; }
.hp-kpt h4 { margin: 0 0 .4rem; font-size: .9rem; text-align: center; }
.hp-kpt p { margin: 0 0 .5rem; padding: .5rem; color: #1f2937; background: var(--c); box-shadow: 0 1px 3px rgb(0 0 0 / .25); rotate: -1deg; }
.hp-kpt p:nth-of-type(even) { rotate: 1.5deg; }
</style>
<div class="hp-kpt" role="img" aria-label="KPT のボード。Keep は毎日のデプロイと小さい PR、Problem はテストが遅い、Try はテストの並列化">
  <div style="--c: #bbf7d0"><h4>Keep</h4><p>毎日デプロイした</p><p>PR を小さくした</p></div>
  <div style="--c: #fecaca"><h4>Problem</h4><p>テストが遅い</p></div>
  <div style="--c: #bfdbfe"><h4>Try</h4><p>テストを並列にする</p></div>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-kpt { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .5rem; margin: 1rem 0; font-size: .85rem; }
.hp-kpt h4 { margin: 0 0 .4rem; font-size: .9rem; text-align: center; }
.hp-kpt p { margin: 0 0 .5rem; padding: .5rem; color: #1f2937; background: var(--c); box-shadow: 0 1px 3px rgb(0 0 0 / .25); rotate: -1deg; }
.hp-kpt p:nth-of-type(even) { rotate: 1.5deg; }
</style>
<div class="hp-kpt" role="img" aria-label="KPT のボード。Keep は毎日のデプロイと小さい PR、Problem はテストが遅い、Try はテストの並列化">
  <div style="--c: #bbf7d0"><h4>Keep</h4><p>毎日デプロイした</p><p>PR を小さくした</p></div>
  <div style="--c: #fecaca"><h4>Problem</h4><p>テストが遅い</p></div>
  <div style="--c: #bfdbfe"><h4>Try</h4><p>テストを並列にする</p></div>
</div>
```

</details>

スライドでは：どれもそのまま使えます。Slidev には二段組み用のレイアウト（`two-cols`）もあります。数字を大きく見せるカード（10.7）は、スライド 1 枚に 1 つだけ置くと伝わりやすくなります。

## 11. 動きと操作

動きは目を引きますが、記事では控えめにします。動きを減らす設定（`prefers-reduced-motion`）の人には止めます。

### 11.1. 流れる点線

SVG の点線をずらし続けると、データが流れているように見えます。

<style>
.hp-dash svg { width: 100%; max-width: 28rem; height: auto; display: block; margin: 1rem auto; }
.hp-dash rect { fill: none; stroke: currentColor; stroke-width: 2; }
.hp-dash text { fill: currentColor; font: 600 14px system-ui, sans-serif; text-anchor: middle; dominant-baseline: middle; }
.hp-dash .wire { stroke: #3b82f6; stroke-width: 3; stroke-dasharray: 8 6; animation: hp-flow 1s linear infinite; }
@keyframes hp-flow { to { stroke-dashoffset: -14; } }
@media (prefers-reduced-motion: reduce) { .hp-dash .wire { animation: none; } }
</style>
<div class="hp-dash">
  <svg viewBox="0 0 360 80" role="img" aria-label="センサーからサーバーへデータが流れる図">
    <rect x="5" y="15" width="100" height="50" rx="8"/><text x="55" y="40">センサー</text>
    <line class="wire" x1="105" y1="40" x2="255" y2="40"/>
    <rect x="255" y="15" width="100" height="50" rx="8"/><text x="305" y="40">サーバー</text>
  </svg>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-dash svg { width: 100%; max-width: 28rem; height: auto; display: block; margin: 1rem auto; }
.hp-dash rect { fill: none; stroke: currentColor; stroke-width: 2; }
.hp-dash text { fill: currentColor; font: 600 14px system-ui, sans-serif; text-anchor: middle; dominant-baseline: middle; }
.hp-dash .wire { stroke: #3b82f6; stroke-width: 3; stroke-dasharray: 8 6; animation: hp-flow 1s linear infinite; }
@keyframes hp-flow { to { stroke-dashoffset: -14; } }
@media (prefers-reduced-motion: reduce) { .hp-dash .wire { animation: none; } }
</style>
<div class="hp-dash">
  <svg viewBox="0 0 360 80" role="img" aria-label="センサーからサーバーへデータが流れる図">
    <rect x="5" y="15" width="100" height="50" rx="8"/><text x="55" y="40">センサー</text>
    <line class="wire" x1="105" y1="40" x2="255" y2="40"/>
    <rect x="255" y="15" width="100" height="50" rx="8"/><text x="305" y="40">サーバー</text>
  </svg>
</div>
```

</details>

### 11.2. 状態を示す点滅

「稼働中」のような状態を、ゆっくり脈打つ点で示します。

<style>
.hp-pulse { display: inline-flex; align-items: center; gap: .5rem; }
.hp-pulse i { width: .7rem; height: .7rem; border-radius: 50%; background: #10b981; box-shadow: 0 0 0 0 #10b981; animation: hp-pulse 2s infinite; }
@keyframes hp-pulse { 70% { box-shadow: 0 0 0 .5rem transparent; } 100% { box-shadow: 0 0 0 0 transparent; } }
@media (prefers-reduced-motion: reduce) { .hp-pulse i { animation: none; } }
</style>
<p class="hp-pulse"><i aria-hidden="true"></i>本番環境：稼働中</p>

<details>
<summary>ソース</summary>

```html
<style>
.hp-pulse { display: inline-flex; align-items: center; gap: .5rem; }
.hp-pulse i { width: .7rem; height: .7rem; border-radius: 50%; background: #10b981; box-shadow: 0 0 0 0 #10b981; animation: hp-pulse 2s infinite; }
@keyframes hp-pulse { 70% { box-shadow: 0 0 0 .5rem transparent; } 100% { box-shadow: 0 0 0 0 transparent; } }
@media (prefers-reduced-motion: reduce) { .hp-pulse i { animation: none; } }
</style>
<p class="hp-pulse"><i aria-hidden="true"></i>本番環境：稼働中</p>
```

</details>

### 11.3. マウスを乗せると説明が出る

`:hover` と `:focus-within` で、マウスを箱に乗せたときだけ説明を出します。キーボードでも出るよう、箱に `tabindex="0"` を付けます。

<style>
.hp-hover { display: flex; flex-wrap: wrap; gap: .75rem; margin: 1rem 0; }
.hp-hover div { flex: 1 1 8rem; padding: .75rem; border: 2px solid currentColor; border-radius: .5rem; transition: background .2s, transform .2s; }
.hp-hover small { display: block; max-height: 0; overflow: hidden; opacity: 0; transition: max-height .3s, opacity .3s; }
.hp-hover div:hover, .hp-hover div:focus-within, .hp-hover div:focus { background: color-mix(in srgb, #3b82f6 15%, transparent); transform: translateY(-2px); }
.hp-hover div:hover small, .hp-hover div:focus small { max-height: 4rem; opacity: 1; }
@media (prefers-reduced-motion: reduce) { .hp-hover div, .hp-hover small { transition: none; } }
</style>
<div class="hp-hover">
  <div tabindex="0"><b>Plan</b><small>何をするか決める</small></div>
  <div tabindex="0"><b>Do</b><small>やってみる</small></div>
  <div tabindex="0"><b>Check</b><small>結果を見る</small></div>
  <div tabindex="0"><b>Act</b><small>次に生かす</small></div>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-hover { display: flex; flex-wrap: wrap; gap: .75rem; margin: 1rem 0; }
.hp-hover div { flex: 1 1 8rem; padding: .75rem; border: 2px solid currentColor; border-radius: .5rem; transition: background .2s, transform .2s; }
.hp-hover small { display: block; max-height: 0; overflow: hidden; opacity: 0; transition: max-height .3s, opacity .3s; }
.hp-hover div:hover, .hp-hover div:focus-within, .hp-hover div:focus { background: color-mix(in srgb, #3b82f6 15%, transparent); transform: translateY(-2px); }
.hp-hover div:hover small, .hp-hover div:focus small { max-height: 4rem; opacity: 1; }
@media (prefers-reduced-motion: reduce) { .hp-hover div, .hp-hover small { transition: none; } }
</style>
<div class="hp-hover">
  <div tabindex="0"><b>Plan</b><small>何をするか決める</small></div>
  <div tabindex="0"><b>Do</b><small>やってみる</small></div>
  <div tabindex="0"><b>Check</b><small>結果を見る</small></div>
  <div tabindex="0"><b>Act</b><small>次に生かす</small></div>
</div>
```

</details>

### 11.4. 開いて見る答え

`<details>` を使うと、JavaScript なしで「答えを隠しておいて、開くと見える」形になります。クイズや補足に向いています。

<style>
.hp-quiz { margin: 1rem 0; border: 2px solid #8b5cf6; border-radius: .5rem; padding: .5rem 1rem; }
.hp-quiz summary { cursor: pointer; font-weight: 700; }
.hp-quiz[open] summary { margin-bottom: .5rem; }
</style>
<details class="hp-quiz">
  <summary>問題：CSS だけで円グラフは描ける？</summary>
  描けます。<code>conic-gradient()</code> を使います（6.3 を見てください）。
</details>

<details>
<summary>ソース</summary>

```html
<style>
.hp-quiz { margin: 1rem 0; border: 2px solid #8b5cf6; border-radius: .5rem; padding: .5rem 1rem; }
.hp-quiz summary { cursor: pointer; font-weight: 700; }
.hp-quiz[open] summary { margin-bottom: .5rem; }
</style>
<details class="hp-quiz">
  <summary>問題：CSS だけで円グラフは描ける？</summary>
  描けます。<code>conic-gradient()</code> を使います（6.3 を見てください）。
</details>
```

</details>

### 11.5. タブで切り替える

ラジオボタンと `:has()` を組み合わせると、JavaScript なしでタブを切り替えられます。キーボードでも矢印キーで選べます。

<style>
.hp-tabs { margin: 1rem 0; border: 1px solid color-mix(in srgb, currentColor 30%, transparent); border-radius: .5rem; overflow: hidden; }
.hp-tabs .bar { display: flex; border-bottom: 1px solid color-mix(in srgb, currentColor 30%, transparent); }
.hp-tabs input { position: absolute; opacity: 0; pointer-events: none; }
.hp-tabs label { flex: 1; padding: .5rem; text-align: center; cursor: pointer; font-size: .9rem; }
.hp-tabs label:has(input:checked) { font-weight: 700; box-shadow: inset 0 -3px #3b82f6; }
.hp-tabs label:has(input:focus-visible) { outline: 2px solid #3b82f6; outline-offset: -2px; }
.hp-tabs .panel { display: none; padding: .75rem 1rem; }
.hp-tabs:has(.t1:checked) .p1, .hp-tabs:has(.t2:checked) .p2, .hp-tabs:has(.t3:checked) .p3 { display: block; }
</style>
<div class="hp-tabs">
  <div class="bar" role="radiogroup" aria-label="パッケージマネージャー">
    <label><input type="radio" name="hp-tabs" class="t1" checked>npm</label>
    <label><input type="radio" name="hp-tabs" class="t2">pnpm</label>
    <label><input type="radio" name="hp-tabs" class="t3">yarn</label>
  </div>
  <div class="panel p1"><code>npm install</code></div>
  <div class="panel p2"><code>pnpm install</code></div>
  <div class="panel p3"><code>yarn install</code></div>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-tabs { margin: 1rem 0; border: 1px solid color-mix(in srgb, currentColor 30%, transparent); border-radius: .5rem; overflow: hidden; }
.hp-tabs .bar { display: flex; border-bottom: 1px solid color-mix(in srgb, currentColor 30%, transparent); }
.hp-tabs input { position: absolute; opacity: 0; pointer-events: none; }
.hp-tabs label { flex: 1; padding: .5rem; text-align: center; cursor: pointer; font-size: .9rem; }
.hp-tabs label:has(input:checked) { font-weight: 700; box-shadow: inset 0 -3px #3b82f6; }
.hp-tabs label:has(input:focus-visible) { outline: 2px solid #3b82f6; outline-offset: -2px; }
.hp-tabs .panel { display: none; padding: .75rem 1rem; }
.hp-tabs:has(.t1:checked) .p1, .hp-tabs:has(.t2:checked) .p2, .hp-tabs:has(.t3:checked) .p3 { display: block; }
</style>
<div class="hp-tabs">
  <div class="bar" role="radiogroup" aria-label="パッケージマネージャー">
    <label><input type="radio" name="hp-tabs" class="t1" checked>npm</label>
    <label><input type="radio" name="hp-tabs" class="t2">pnpm</label>
    <label><input type="radio" name="hp-tabs" class="t3">yarn</label>
  </div>
  <div class="panel p1"><code>npm install</code></div>
  <div class="panel p2"><code>pnpm install</code></div>
  <div class="panel p3"><code>yarn install</code></div>
</div>
```

</details>

### 11.6. スイッチで図の状態を切り替える

チェックボックスをスイッチの形にして、オンのときだけ図の色や文字を変えます。親の要素に `:has(input:checked)` を付けて切り替えています。

<style>
.hp-switch { margin: 1rem 0; font-size: .9rem; }
.hp-switch label { display: inline-flex; align-items: center; gap: .5rem; cursor: pointer; }
.hp-switch input { appearance: none; position: relative; width: 2.5rem; height: 1.4rem; margin: 0; border-radius: 1rem; background: color-mix(in srgb, currentColor 25%, transparent); cursor: pointer; transition: background .2s; }
.hp-switch input::before { content: ""; position: absolute; top: .15rem; left: .15rem; width: 1.1rem; height: 1.1rem; border-radius: 50%; background: #fff; transition: translate .2s; }
.hp-switch input:checked { background: #ef4444; }
.hp-switch input:checked::before { translate: 1.1rem 0; }
.hp-switch input:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
.hp-switch .sys { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem; margin: .75rem 0 .5rem; }
.hp-switch .box { padding: .4rem .8rem; border: 2px solid #10b981; border-radius: .4rem; background: color-mix(in srgb, #10b981 15%, transparent); }
.hp-switch .standby { opacity: .5; border-style: dashed; }
.hp-switch:has(input:checked) .primary { border-color: #ef4444; background: color-mix(in srgb, #ef4444 15%, transparent); text-decoration: line-through; }
.hp-switch:has(input:checked) .standby { opacity: 1; border-style: solid; }
.hp-switch .ng, .hp-switch:has(input:checked) .ok { display: none; }
.hp-switch:has(input:checked) .ng { display: inline; }
.hp-switch p { margin: 0; }
@media (prefers-reduced-motion: reduce) { .hp-switch input, .hp-switch input::before { transition: none; } }
</style>
<div class="hp-switch">
  <label><input type="checkbox">障害を起こす</label>
  <div class="sys"><span class="box">アプリ</span><span>→</span><span class="box primary">プライマリ DB</span><span class="box standby">レプリカ DB</span></div>
  <p><span class="ok">通常：アプリはプライマリ DB に書き込みます。</span><span class="ng">障害：プライマリ DB が止まり、レプリカ DB に切り替えました。</span></p>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-switch { margin: 1rem 0; font-size: .9rem; }
.hp-switch label { display: inline-flex; align-items: center; gap: .5rem; cursor: pointer; }
.hp-switch input { appearance: none; position: relative; width: 2.5rem; height: 1.4rem; margin: 0; border-radius: 1rem; background: color-mix(in srgb, currentColor 25%, transparent); cursor: pointer; transition: background .2s; }
.hp-switch input::before { content: ""; position: absolute; top: .15rem; left: .15rem; width: 1.1rem; height: 1.1rem; border-radius: 50%; background: #fff; transition: translate .2s; }
.hp-switch input:checked { background: #ef4444; }
.hp-switch input:checked::before { translate: 1.1rem 0; }
.hp-switch input:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
.hp-switch .sys { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem; margin: .75rem 0 .5rem; }
.hp-switch .box { padding: .4rem .8rem; border: 2px solid #10b981; border-radius: .4rem; background: color-mix(in srgb, #10b981 15%, transparent); }
.hp-switch .standby { opacity: .5; border-style: dashed; }
.hp-switch:has(input:checked) .primary { border-color: #ef4444; background: color-mix(in srgb, #ef4444 15%, transparent); text-decoration: line-through; }
.hp-switch:has(input:checked) .standby { opacity: 1; border-style: solid; }
.hp-switch .ng, .hp-switch:has(input:checked) .ok { display: none; }
.hp-switch:has(input:checked) .ng { display: inline; }
.hp-switch p { margin: 0; }
@media (prefers-reduced-motion: reduce) { .hp-switch input, .hp-switch input::before { transition: none; } }
</style>
<div class="hp-switch">
  <label><input type="checkbox">障害を起こす</label>
  <div class="sys"><span class="box">アプリ</span><span>→</span><span class="box primary">プライマリ DB</span><span class="box standby">レプリカ DB</span></div>
  <p><span class="ok">通常：アプリはプライマリ DB に書き込みます。</span><span class="ng">障害：プライマリ DB が止まり、レプリカ DB に切り替えました。</span></p>
</div>
```

</details>

### 11.7. 関係する箱を強調する

左の箱にマウスを乗せるか、Tab キーで選ぶと、関係する右の箱だけが濃く残ります。`:has(.from-a:is(:hover, :focus))` のように、関係ごとに 1 行ずつ書いています。

<style>
.hp-rel { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .5rem 1.5rem; margin: 1rem 0; font-size: .85rem; }
.hp-rel .col { display: grid; gap: .5rem; align-content: start; }
.hp-rel span { padding: .4rem .6rem; border: 2px solid var(--c, currentColor); border-radius: .4rem; transition: opacity .2s; }
.hp-rel .src { --c: #3b82f6; cursor: pointer; }
.hp-rel .src:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
.hp-rel .out { --c: #8b5cf6; }
.hp-rel:has(.src:is(:hover, :focus)) .out { opacity: .25; }
.hp-rel:has(.from-a:is(:hover, :focus)) .to-a,
.hp-rel:has(.from-s:is(:hover, :focus)) .to-s,
.hp-rel:has(.from-r:is(:hover, :focus)) .to-r { opacity: 1; background: color-mix(in srgb, #8b5cf6 18%, transparent); }
@media (prefers-reduced-motion: reduce) { .hp-rel span { transition: none; } }
</style>
<div class="hp-rel" role="group" aria-label="記事は一覧、フィード、タグ、OGP 画像に出ます。スライドは一覧、タグ、OGP 画像に出ます。経歴は OGP 画像に出ます">
  <div class="col">
    <span class="src from-a" tabindex="0">記事</span>
    <span class="src from-s" tabindex="0">スライド</span>
    <span class="src from-r" tabindex="0">経歴</span>
  </div>
  <div class="col">
    <span class="out to-a to-s">一覧</span>
    <span class="out to-a">フィード</span>
    <span class="out to-a to-s">タグ</span>
    <span class="out to-a to-s to-r">OGP 画像</span>
  </div>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-rel { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .5rem 1.5rem; margin: 1rem 0; font-size: .85rem; }
.hp-rel .col { display: grid; gap: .5rem; align-content: start; }
.hp-rel span { padding: .4rem .6rem; border: 2px solid var(--c, currentColor); border-radius: .4rem; transition: opacity .2s; }
.hp-rel .src { --c: #3b82f6; cursor: pointer; }
.hp-rel .src:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
.hp-rel .out { --c: #8b5cf6; }
.hp-rel:has(.src:is(:hover, :focus)) .out { opacity: .25; }
.hp-rel:has(.from-a:is(:hover, :focus)) .to-a,
.hp-rel:has(.from-s:is(:hover, :focus)) .to-s,
.hp-rel:has(.from-r:is(:hover, :focus)) .to-r { opacity: 1; background: color-mix(in srgb, #8b5cf6 18%, transparent); }
@media (prefers-reduced-motion: reduce) { .hp-rel span { transition: none; } }
</style>
<div class="hp-rel" role="group" aria-label="記事は一覧、フィード、タグ、OGP 画像に出ます。スライドは一覧、タグ、OGP 画像に出ます。経歴は OGP 画像に出ます">
  <div class="col">
    <span class="src from-a" tabindex="0">記事</span>
    <span class="src from-s" tabindex="0">スライド</span>
    <span class="src from-r" tabindex="0">経歴</span>
  </div>
  <div class="col">
    <span class="out to-a to-s">一覧</span>
    <span class="out to-a">フィード</span>
    <span class="out to-a to-s">タグ</span>
    <span class="out to-a to-s to-r">OGP 画像</span>
  </div>
</div>
```

</details>

### 11.8. 線に沿って動く点

CSS の `offset-path` に線と同じ `path()` を書くと、点がその線に沿って動きます。SVG の中の要素なので、図が縮んでも点は線から外れません。

<style>
.hp-move { display: block; width: min(100%, 26rem); margin: 1rem auto; }
.hp-move .line { fill: none; stroke: color-mix(in srgb, currentColor 40%, transparent); stroke-width: 2; stroke-dasharray: 5 5; }
.hp-move rect { fill: color-mix(in srgb, #3b82f6 18%, transparent); stroke: #3b82f6; stroke-width: 2; }
.hp-move text { fill: currentColor; font-size: 14px; text-anchor: middle; }
.hp-move .dot { fill: #f59e0b; offset-path: path("M60 90 C110 10, 210 10, 260 90"); animation: hp-move 3s linear infinite; }
@keyframes hp-move { from { offset-distance: 0%; } to { offset-distance: 100%; } }
@media (prefers-reduced-motion: reduce) { .hp-move .dot { animation: none; offset-distance: 50%; } }
</style>
<svg class="hp-move" viewBox="0 0 320 130" role="img" aria-label="送信元から宛先へ、弧を描く線に沿ってデータの点が動く図">
  <path class="line" d="M60 90 C110 10, 210 10, 260 90"/>
  <rect x="10" y="90" width="100" height="34" rx="8"/><text x="60" y="112">送信元</text>
  <rect x="210" y="90" width="100" height="34" rx="8"/><text x="260" y="112">宛先</text>
  <circle class="dot" r="7"/>
</svg>

<details>
<summary>ソース</summary>

```html
<style>
.hp-move { display: block; width: min(100%, 26rem); margin: 1rem auto; }
.hp-move .line { fill: none; stroke: color-mix(in srgb, currentColor 40%, transparent); stroke-width: 2; stroke-dasharray: 5 5; }
.hp-move rect { fill: color-mix(in srgb, #3b82f6 18%, transparent); stroke: #3b82f6; stroke-width: 2; }
.hp-move text { fill: currentColor; font-size: 14px; text-anchor: middle; }
.hp-move .dot { fill: #f59e0b; offset-path: path("M60 90 C110 10, 210 10, 260 90"); animation: hp-move 3s linear infinite; }
@keyframes hp-move { from { offset-distance: 0%; } to { offset-distance: 100%; } }
@media (prefers-reduced-motion: reduce) { .hp-move .dot { animation: none; offset-distance: 50%; } }
</style>
<svg class="hp-move" viewBox="0 0 320 130" role="img" aria-label="送信元から宛先へ、弧を描く線に沿ってデータの点が動く図">
  <path class="line" d="M60 90 C110 10, 210 10, 260 90"/>
  <rect x="10" y="90" width="100" height="34" rx="8"/><text x="60" y="112">送信元</text>
  <rect x="210" y="90" width="100" height="34" rx="8"/><text x="260" y="112">宛先</text>
  <circle class="dot" r="7"/>
</svg>
```

</details>

### 11.9. リクエストが流れる構成図

非同期の処理で、リクエストがどの順に進むかを点の動きで見せます。点は区間ごとに順番に動き、スイッチで止められます。動きを減らす設定では点を出さず、下の番号付きの説明だけで読めるようにしています。

<style>
.hp-req { margin: 1rem 0; font-size: .85rem; }
.hp-req svg { display: block; width: min(100%, 26rem); margin: 0 auto; }
.hp-req rect { fill: color-mix(in srgb, #3b82f6 15%, transparent); stroke: #3b82f6; stroke-width: 2; }
.hp-req text { fill: currentColor; font-size: 13px; text-anchor: middle; dominant-baseline: central; }
.hp-req .wire { fill: none; stroke: color-mix(in srgb, currentColor 45%, transparent); stroke-width: 2; }
.hp-req marker path { fill: color-mix(in srgb, currentColor 45%, transparent); }
.hp-req .dot { fill: #f59e0b; opacity: 0; animation: hp-req 4s linear infinite; }
.hp-req .d1 { offset-path: path("M90 38 L140 38"); }
.hp-req .d2 { offset-path: path("M220 38 L270 38"); animation-delay: 1s; }
.hp-req .d3 { offset-path: path("M310 56 L310 100"); animation-delay: 2s; }
.hp-req .d4 { offset-path: path("M270 118 L220 118"); animation-delay: 3s; }
@keyframes hp-req { 0% { offset-distance: 0%; opacity: 1; } 22% { offset-distance: 100%; opacity: 1; } 25%, 100% { offset-distance: 100%; opacity: 0; } }
.hp-req:has(input:checked) .dot { animation-play-state: paused; }
.hp-req label { display: inline-flex; gap: .4rem; align-items: center; cursor: pointer; }
.hp-req ol { margin: .5rem 0 0; padding-left: 1.5rem; }
@media (prefers-reduced-motion: reduce) { .hp-req .dot, .hp-req label { display: none; } }
</style>
<div class="hp-req">
  <svg viewBox="0 0 360 150" role="img" aria-label="ブラウザから API、API からキュー、キューからワーカー、ワーカーから DB へ順に進む構成図">
    <defs><marker id="hp-req-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
    <rect x="10" y="20" width="80" height="36" rx="8"/><text x="50" y="38">ブラウザ</text>
    <rect x="140" y="20" width="80" height="36" rx="8"/><text x="180" y="38">API</text>
    <rect x="270" y="20" width="80" height="36" rx="8"/><text x="310" y="38">キュー</text>
    <rect x="270" y="100" width="80" height="36" rx="8"/><text x="310" y="118">ワーカー</text>
    <rect x="140" y="100" width="80" height="36" rx="8"/><text x="180" y="118">DB</text>
    <path class="wire" d="M90 38 L140 38" marker-end="url(#hp-req-head)"/>
    <path class="wire" d="M220 38 L270 38" marker-end="url(#hp-req-head)"/>
    <path class="wire" d="M310 56 L310 100" marker-end="url(#hp-req-head)"/>
    <path class="wire" d="M270 118 L220 118" marker-end="url(#hp-req-head)"/>
    <circle class="dot d1" r="6"/><circle class="dot d2" r="6"/><circle class="dot d3" r="6"/><circle class="dot d4" r="6"/>
  </svg>
  <label><input type="checkbox">動きを止める</label>
  <ol><li>ブラウザが API にリクエストを送る</li><li>API がジョブをキューに積み、すぐに応答する</li><li>ワーカーがキューからジョブを取り出す</li><li>ワーカーが結果を DB に書く</li></ol>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-req { margin: 1rem 0; font-size: .85rem; }
.hp-req svg { display: block; width: min(100%, 26rem); margin: 0 auto; }
.hp-req rect { fill: color-mix(in srgb, #3b82f6 15%, transparent); stroke: #3b82f6; stroke-width: 2; }
.hp-req text { fill: currentColor; font-size: 13px; text-anchor: middle; dominant-baseline: central; }
.hp-req .wire { fill: none; stroke: color-mix(in srgb, currentColor 45%, transparent); stroke-width: 2; }
.hp-req marker path { fill: color-mix(in srgb, currentColor 45%, transparent); }
.hp-req .dot { fill: #f59e0b; opacity: 0; animation: hp-req 4s linear infinite; }
.hp-req .d1 { offset-path: path("M90 38 L140 38"); }
.hp-req .d2 { offset-path: path("M220 38 L270 38"); animation-delay: 1s; }
.hp-req .d3 { offset-path: path("M310 56 L310 100"); animation-delay: 2s; }
.hp-req .d4 { offset-path: path("M270 118 L220 118"); animation-delay: 3s; }
@keyframes hp-req { 0% { offset-distance: 0%; opacity: 1; } 22% { offset-distance: 100%; opacity: 1; } 25%, 100% { offset-distance: 100%; opacity: 0; } }
.hp-req:has(input:checked) .dot { animation-play-state: paused; }
.hp-req label { display: inline-flex; gap: .4rem; align-items: center; cursor: pointer; }
.hp-req ol { margin: .5rem 0 0; padding-left: 1.5rem; }
@media (prefers-reduced-motion: reduce) { .hp-req .dot, .hp-req label { display: none; } }
</style>
<div class="hp-req">
  <svg viewBox="0 0 360 150" role="img" aria-label="ブラウザから API、API からキュー、キューからワーカー、ワーカーから DB へ順に進む構成図">
    <defs><marker id="hp-req-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
    <rect x="10" y="20" width="80" height="36" rx="8"/><text x="50" y="38">ブラウザ</text>
    <rect x="140" y="20" width="80" height="36" rx="8"/><text x="180" y="38">API</text>
    <rect x="270" y="20" width="80" height="36" rx="8"/><text x="310" y="38">キュー</text>
    <rect x="270" y="100" width="80" height="36" rx="8"/><text x="310" y="118">ワーカー</text>
    <rect x="140" y="100" width="80" height="36" rx="8"/><text x="180" y="118">DB</text>
    <path class="wire" d="M90 38 L140 38" marker-end="url(#hp-req-head)"/>
    <path class="wire" d="M220 38 L270 38" marker-end="url(#hp-req-head)"/>
    <path class="wire" d="M310 56 L310 100" marker-end="url(#hp-req-head)"/>
    <path class="wire" d="M270 118 L220 118" marker-end="url(#hp-req-head)"/>
    <circle class="dot d1" r="6"/><circle class="dot d2" r="6"/><circle class="dot d3" r="6"/><circle class="dot d4" r="6"/>
  </svg>
  <label><input type="checkbox">動きを止める</label>
  <ol><li>ブラウザが API にリクエストを送る</li><li>API がジョブをキューに積み、すぐに応答する</li><li>ワーカーがキューからジョブを取り出す</li><li>ワーカーが結果を DB に書く</li></ol>
</div>
```

</details>

### 11.10. 値まで数え上がるメーター

`@property` で型を登録した CSS 変数は、アニメーションで数を変えられます。テストのカバレッジが 0% から 72% まで数え上がり、棒も一緒に伸びます。

<style>
@property --hp-cover { syntax: "<integer>"; inherits: true; initial-value: 0; }
.hp-cover { --hp-cover: 72; margin: 1rem 0; font-size: .9rem; animation: hp-cover 1.6s ease-out both; counter-reset: hp-cover var(--hp-cover); }
@keyframes hp-cover { from { --hp-cover: 0; } }
.hp-cover .num::after { content: counter(hp-cover) "%"; font-size: 1.75rem; font-weight: 700; font-variant-numeric: tabular-nums; }
.hp-cover .bar { height: .75rem; margin-top: .25rem; border-radius: .4rem; background: color-mix(in srgb, currentColor 12%, transparent); }
.hp-cover .bar span { display: block; height: 100%; width: calc(var(--hp-cover) * 1%); border-radius: .4rem; background: #10b981; }
@media (prefers-reduced-motion: reduce) { .hp-cover { animation: none; } }
</style>
<div class="hp-cover" role="img" aria-label="テストのカバレッジ 72%">
  <span>テストのカバレッジ</span> <span class="num"></span>
  <div class="bar"><span></span></div>
</div>

<details>
<summary>ソース</summary>

```html
<style>
@property --hp-cover { syntax: "<integer>"; inherits: true; initial-value: 0; }
.hp-cover { --hp-cover: 72; margin: 1rem 0; font-size: .9rem; animation: hp-cover 1.6s ease-out both; counter-reset: hp-cover var(--hp-cover); }
@keyframes hp-cover { from { --hp-cover: 0; } }
.hp-cover .num::after { content: counter(hp-cover) "%"; font-size: 1.75rem; font-weight: 700; font-variant-numeric: tabular-nums; }
.hp-cover .bar { height: .75rem; margin-top: .25rem; border-radius: .4rem; background: color-mix(in srgb, currentColor 12%, transparent); }
.hp-cover .bar span { display: block; height: 100%; width: calc(var(--hp-cover) * 1%); border-radius: .4rem; background: #10b981; }
@media (prefers-reduced-motion: reduce) { .hp-cover { animation: none; } }
</style>
<div class="hp-cover" role="img" aria-label="テストのカバレッジ 72%">
  <span>テストのカバレッジ</span> <span class="num"></span>
  <div class="bar"><span></span></div>
</div>
```

</details>

### 11.11. 順に現れる手順

手順を 1 つずつ表示します。遅れの時間は各項目に書いた `--i` に掛けて決めています。

<style>
.hp-seq { margin: 1rem 0; padding-left: 1.5rem; }
.hp-seq li { margin: .35rem 0; animation: hp-seq .5s ease-out both; animation-delay: calc(var(--i) * .6s); }
@keyframes hp-seq { from { opacity: 0; translate: 0 .5rem; } }
@media (prefers-reduced-motion: reduce) { .hp-seq li { animation: none; } }
</style>
<ol class="hp-seq" aria-label="障害が起きたときの手順">
  <li style="--i: 0">アラートを確認し、影響の範囲を見る</li>
  <li style="--i: 1">直前のデプロイを戻す</li>
  <li style="--i: 2">エラー率が下がったことを確かめる</li>
  <li style="--i: 3">原因を調べ、ふりかえりに書く</li>
</ol>

<details>
<summary>ソース</summary>

```html
<style>
.hp-seq { margin: 1rem 0; padding-left: 1.5rem; }
.hp-seq li { margin: .35rem 0; animation: hp-seq .5s ease-out both; animation-delay: calc(var(--i) * .6s); }
@keyframes hp-seq { from { opacity: 0; translate: 0 .5rem; } }
@media (prefers-reduced-motion: reduce) { .hp-seq li { animation: none; } }
</style>
<ol class="hp-seq" aria-label="障害が起きたときの手順">
  <li style="--i: 0">アラートを確認し、影響の範囲を見る</li>
  <li style="--i: 1">直前のデプロイを戻す</li>
  <li style="--i: 2">エラー率が下がったことを確かめる</li>
  <li style="--i: 3">原因を調べ、ふりかえりに書く</li>
</ol>
```

</details>

### 11.12. スクロールに合わせて進むタイムライン

`animation-timeline: view()` を使うと、項目が画面に入るのに合わせて色が付きます。対応していないブラウザでは `@supports` の中の指定が効かず、最初からすべて表示されます。

<style>
.hp-scroll { margin: 1rem 0; padding-left: 1.25rem; border-left: 3px solid color-mix(in srgb, currentColor 20%, transparent); list-style: none; }
.hp-scroll li { position: relative; margin: 0 0 1rem; }
.hp-scroll li::before { content: ""; position: absolute; left: -1.75rem; top: .3rem; width: .8rem; height: .8rem; border-radius: 50%; background: #8b5cf6; }
.hp-scroll b { display: block; }
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .hp-scroll li { animation: hp-scroll linear both; animation-timeline: view(); animation-range: entry 0% cover 35%; }
    @keyframes hp-scroll { from { opacity: .25; } to { opacity: 1; } }
  }
}
</style>
<ol class="hp-scroll" aria-label="データベース移行の経過">
  <li><b>1 週目</b>新しい DB を用意し、書き込みを両方に流す</li>
  <li><b>2 週目</b>古いデータを新しい DB に写す</li>
  <li><b>3 週目</b>読み込みを新しい DB に切り替える</li>
  <li><b>4 週目</b>古い DB への書き込みを止める</li>
</ol>

<details>
<summary>ソース</summary>

```html
<style>
.hp-scroll { margin: 1rem 0; padding-left: 1.25rem; border-left: 3px solid color-mix(in srgb, currentColor 20%, transparent); list-style: none; }
.hp-scroll li { position: relative; margin: 0 0 1rem; }
.hp-scroll li::before { content: ""; position: absolute; left: -1.75rem; top: .3rem; width: .8rem; height: .8rem; border-radius: 50%; background: #8b5cf6; }
.hp-scroll b { display: block; }
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .hp-scroll li { animation: hp-scroll linear both; animation-timeline: view(); animation-range: entry 0% cover 35%; }
    @keyframes hp-scroll { from { opacity: .25; } to { opacity: 1; } }
  }
}
</style>
<ol class="hp-scroll" aria-label="データベース移行の経過">
  <li><b>1 週目</b>新しい DB を用意し、書き込みを両方に流す</li>
  <li><b>2 週目</b>古いデータを新しい DB に写す</li>
  <li><b>3 週目</b>読み込みを新しい DB に切り替える</li>
  <li><b>4 週目</b>古い DB への書き込みを止める</li>
</ol>
```

</details>

### 11.13. 順に入れ替わるデプロイ

ローリングデプロイで、サーバーが 1 台ずつ新しいバージョンに替わる様子と、新しいバージョンの割合の棒を同じ時間で動かします。動きを減らす設定では半分まで進んだ途中の状態で止めています。

<style>
.hp-roll { margin: 1rem 0; font-size: .85rem; }
.hp-roll .servers { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: .5rem; }
.hp-roll .s { position: relative; padding: .5rem 0; text-align: center; border: 2px solid #9ca3af; border-radius: .4rem; }
.hp-roll .s1 { animation: hp-roll1 6s step-end infinite; } .hp-roll .s2 { animation: hp-roll2 6s step-end infinite; }
.hp-roll .s3 { animation: hp-roll3 6s step-end infinite; } .hp-roll .s4 { animation: hp-roll4 6s step-end infinite; }
@keyframes hp-roll1 { 0% { border-color: #9ca3af; } 16.6%, 100% { border-color: #10b981; background: color-mix(in srgb, #10b981 18%, transparent); } }
@keyframes hp-roll2 { 0% { border-color: #9ca3af; } 33.3%, 100% { border-color: #10b981; background: color-mix(in srgb, #10b981 18%, transparent); } }
@keyframes hp-roll3 { 0% { border-color: #9ca3af; } 50%, 100% { border-color: #10b981; background: color-mix(in srgb, #10b981 18%, transparent); } }
@keyframes hp-roll4 { 0% { border-color: #9ca3af; } 66.6%, 100% { border-color: #10b981; background: color-mix(in srgb, #10b981 18%, transparent); } }
.hp-roll .bar { height: .8rem; margin-top: .6rem; border-radius: .4rem; background: color-mix(in srgb, currentColor 12%, transparent); }
.hp-roll .bar span { display: block; height: 100%; width: 0; border-radius: .4rem; background: #10b981; animation: hp-rollbar 6s step-end infinite; }
@keyframes hp-rollbar { 0% { width: 0; } 16.6% { width: 25%; } 33.3% { width: 50%; } 50% { width: 75%; } 66.6%, 100% { width: 100%; } }
.hp-roll p { margin: .3rem 0 0; }
@media (prefers-reduced-motion: reduce) {
  .hp-roll .s, .hp-roll .bar span { animation: none; }
  .hp-roll .s1, .hp-roll .s2 { border-color: #10b981; background: color-mix(in srgb, #10b981 18%, transparent); }
  .hp-roll .bar span { width: 50%; }
}
</style>
<div class="hp-roll" role="img" aria-label="4台のサーバーが1台ずつ v1 から v2 に替わり、v2 の割合が 25% ずつ増えて 100% になるローリングデプロイ">
  <div class="servers"><span class="s s1">#1</span><span class="s s2">#2</span><span class="s s3">#3</span><span class="s s4">#4</span></div>
  <div class="bar"><span></span></div>
  <p>灰色が v1、緑が v2。棒は v2 で動いているサーバーの割合です。</p>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-roll { margin: 1rem 0; font-size: .85rem; }
.hp-roll .servers { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: .5rem; }
.hp-roll .s { position: relative; padding: .5rem 0; text-align: center; border: 2px solid #9ca3af; border-radius: .4rem; }
.hp-roll .s1 { animation: hp-roll1 6s step-end infinite; } .hp-roll .s2 { animation: hp-roll2 6s step-end infinite; }
.hp-roll .s3 { animation: hp-roll3 6s step-end infinite; } .hp-roll .s4 { animation: hp-roll4 6s step-end infinite; }
@keyframes hp-roll1 { 0% { border-color: #9ca3af; } 16.6%, 100% { border-color: #10b981; background: color-mix(in srgb, #10b981 18%, transparent); } }
@keyframes hp-roll2 { 0% { border-color: #9ca3af; } 33.3%, 100% { border-color: #10b981; background: color-mix(in srgb, #10b981 18%, transparent); } }
@keyframes hp-roll3 { 0% { border-color: #9ca3af; } 50%, 100% { border-color: #10b981; background: color-mix(in srgb, #10b981 18%, transparent); } }
@keyframes hp-roll4 { 0% { border-color: #9ca3af; } 66.6%, 100% { border-color: #10b981; background: color-mix(in srgb, #10b981 18%, transparent); } }
.hp-roll .bar { height: .8rem; margin-top: .6rem; border-radius: .4rem; background: color-mix(in srgb, currentColor 12%, transparent); }
.hp-roll .bar span { display: block; height: 100%; width: 0; border-radius: .4rem; background: #10b981; animation: hp-rollbar 6s step-end infinite; }
@keyframes hp-rollbar { 0% { width: 0; } 16.6% { width: 25%; } 33.3% { width: 50%; } 50% { width: 75%; } 66.6%, 100% { width: 100%; } }
.hp-roll p { margin: .3rem 0 0; }
@media (prefers-reduced-motion: reduce) {
  .hp-roll .s, .hp-roll .bar span { animation: none; }
  .hp-roll .s1, .hp-roll .s2 { border-color: #10b981; background: color-mix(in srgb, #10b981 18%, transparent); }
  .hp-roll .bar span { width: 50%; }
}
</style>
<div class="hp-roll" role="img" aria-label="4台のサーバーが1台ずつ v1 から v2 に替わり、v2 の割合が 25% ずつ増えて 100% になるローリングデプロイ">
  <div class="servers"><span class="s s1">#1</span><span class="s s2">#2</span><span class="s s3">#3</span><span class="s s4">#4</span></div>
  <div class="bar"><span></span></div>
  <p>灰色が v1、緑が v2。棒は v2 で動いているサーバーの割合です。</p>
</div>
```

</details>

### 11.14. 順番に振り分けるロードバランサー

ラウンドロビンの振り分けを、向きを変える矢印で見せます。矢印は SVG の線を `rotate` で回し、向いた先のサーバーに色を付けています。

<style>
.hp-rr { display: block; width: min(100%, 24rem); margin: 1rem auto; }
.hp-rr rect { fill: color-mix(in srgb, #3b82f6 15%, transparent); stroke: #3b82f6; stroke-width: 2; }
.hp-rr text { fill: currentColor; font-size: 13px; text-anchor: middle; dominant-baseline: central; }
.hp-rr .ptr { stroke: #f59e0b; stroke-width: 3; transform-box: view-box; transform-origin: 100px 90px; animation: hp-rr 3s step-end infinite; }
.hp-rr marker path { fill: #f59e0b; }
@keyframes hp-rr { 0% { rotate: -20.6deg; } 33.3% { rotate: 0deg; } 66.6% { rotate: 20.6deg; } }
.hp-rr .sv { animation: hp-rr-on 3s step-end infinite; }
.hp-rr .sv2 { animation-delay: 1s; } .hp-rr .sv3 { animation-delay: 2s; }
@keyframes hp-rr-on { 0% { fill: color-mix(in srgb, #f59e0b 35%, transparent); } 33.3%, 100% { fill: color-mix(in srgb, #3b82f6 15%, transparent); } }
@media (prefers-reduced-motion: reduce) { .hp-rr .ptr, .hp-rr .sv { animation: none; } }
</style>
<svg class="hp-rr" viewBox="0 0 320 180" role="img" aria-label="ロードバランサーがリクエストをサーバー1、2、3の順に振り分ける図">
  <defs><marker id="hp-rr-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
  <rect x="10" y="70" width="90" height="40" rx="8"/><text x="55" y="90">LB</text>
  <rect class="sv sv1" x="230" y="12" width="80" height="36" rx="8"/><text x="270" y="30">サーバー 1</text>
  <rect class="sv sv2" x="230" y="72" width="80" height="36" rx="8"/><text x="270" y="90">サーバー 2</text>
  <rect class="sv sv3" x="230" y="132" width="80" height="36" rx="8"/><text x="270" y="150">サーバー 3</text>
  <line class="ptr" x1="100" y1="90" x2="215" y2="90" marker-end="url(#hp-rr-head)"/>
</svg>

<details>
<summary>ソース</summary>

```html
<style>
.hp-rr { display: block; width: min(100%, 24rem); margin: 1rem auto; }
.hp-rr rect { fill: color-mix(in srgb, #3b82f6 15%, transparent); stroke: #3b82f6; stroke-width: 2; }
.hp-rr text { fill: currentColor; font-size: 13px; text-anchor: middle; dominant-baseline: central; }
.hp-rr .ptr { stroke: #f59e0b; stroke-width: 3; transform-box: view-box; transform-origin: 100px 90px; animation: hp-rr 3s step-end infinite; }
.hp-rr marker path { fill: #f59e0b; }
@keyframes hp-rr { 0% { rotate: -20.6deg; } 33.3% { rotate: 0deg; } 66.6% { rotate: 20.6deg; } }
.hp-rr .sv { animation: hp-rr-on 3s step-end infinite; }
.hp-rr .sv2 { animation-delay: 1s; } .hp-rr .sv3 { animation-delay: 2s; }
@keyframes hp-rr-on { 0% { fill: color-mix(in srgb, #f59e0b 35%, transparent); } 33.3%, 100% { fill: color-mix(in srgb, #3b82f6 15%, transparent); } }
@media (prefers-reduced-motion: reduce) { .hp-rr .ptr, .hp-rr .sv { animation: none; } }
</style>
<svg class="hp-rr" viewBox="0 0 320 180" role="img" aria-label="ロードバランサーがリクエストをサーバー1、2、3の順に振り分ける図">
  <defs><marker id="hp-rr-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>
  <rect x="10" y="70" width="90" height="40" rx="8"/><text x="55" y="90">LB</text>
  <rect class="sv sv1" x="230" y="12" width="80" height="36" rx="8"/><text x="270" y="30">サーバー 1</text>
  <rect class="sv sv2" x="230" y="72" width="80" height="36" rx="8"/><text x="270" y="90">サーバー 2</text>
  <rect class="sv sv3" x="230" y="132" width="80" height="36" rx="8"/><text x="270" y="150">サーバー 3</text>
  <line class="ptr" x1="100" y1="90" x2="215" y2="90" marker-end="url(#hp-rr-head)"/>
</svg>
```

</details>

### 11.15. 届くまでの時間の違い

東京から 3 つの地域へ同時に信号を送り、往復にかかる時間の違いを、点が戻ってくる順番で見せます。点の速さは時間の比に合わせていません。時間は説明のための例の値です。

<style>
.hp-rtt { display: block; width: min(100%, 26rem); margin: 1rem auto; }
.hp-rtt .line { stroke: color-mix(in srgb, currentColor 35%, transparent); stroke-width: 2; }
.hp-rtt text { fill: currentColor; font-size: 12px; dominant-baseline: central; }
.hp-rtt circle.end { fill: #3b82f6; }
.hp-rtt .p { fill: #f59e0b; animation: 4s linear infinite; }
.hp-rtt .p1 { offset-path: path("M70 30 H140"); animation-name: hp-rtt1; }
.hp-rtt .p2 { offset-path: path("M70 80 H210"); animation-name: hp-rtt2; }
.hp-rtt .p3 { offset-path: path("M70 130 H290"); animation-name: hp-rtt3; }
@keyframes hp-rtt1 { 0% { offset-distance: 0%; } 5% { offset-distance: 100%; } 10%, 100% { offset-distance: 0%; } }
@keyframes hp-rtt2 { 0% { offset-distance: 0%; } 18% { offset-distance: 100%; } 36%, 100% { offset-distance: 0%; } }
@keyframes hp-rtt3 { 0% { offset-distance: 0%; } 45% { offset-distance: 100%; } 90%, 100% { offset-distance: 0%; } }
@media (prefers-reduced-motion: reduce) { .hp-rtt .p { display: none; } }
</style>
<svg class="hp-rtt" viewBox="0 0 360 160" role="img" aria-label="東京から大阪までの往復は 10 ミリ秒、シンガポールまでは 70 ミリ秒、フランクフルトまでは 230 ミリ秒（例の値）">
  <text x="10" y="80">東京</text>
  <line class="line" x1="70" y1="30" x2="140" y2="30"/><circle class="end" cx="140" cy="30" r="5"/><text x="150" y="30">大阪 10 ms</text>
  <line class="line" x1="70" y1="80" x2="210" y2="80"/><circle class="end" cx="210" cy="80" r="5"/><text x="220" y="80">シンガポール 70 ms</text>
  <line class="line" x1="70" y1="130" x2="290" y2="130"/><circle class="end" cx="290" cy="130" r="5"/><text x="232" y="150">フランクフルト 230 ms</text>
  <circle class="p p1" r="5"/><circle class="p p2" r="5"/><circle class="p p3" r="5"/>
</svg>

<details>
<summary>ソース</summary>

```html
<style>
.hp-rtt { display: block; width: min(100%, 26rem); margin: 1rem auto; }
.hp-rtt .line { stroke: color-mix(in srgb, currentColor 35%, transparent); stroke-width: 2; }
.hp-rtt text { fill: currentColor; font-size: 12px; dominant-baseline: central; }
.hp-rtt circle.end { fill: #3b82f6; }
.hp-rtt .p { fill: #f59e0b; animation: 4s linear infinite; }
.hp-rtt .p1 { offset-path: path("M70 30 H140"); animation-name: hp-rtt1; }
.hp-rtt .p2 { offset-path: path("M70 80 H210"); animation-name: hp-rtt2; }
.hp-rtt .p3 { offset-path: path("M70 130 H290"); animation-name: hp-rtt3; }
@keyframes hp-rtt1 { 0% { offset-distance: 0%; } 5% { offset-distance: 100%; } 10%, 100% { offset-distance: 0%; } }
@keyframes hp-rtt2 { 0% { offset-distance: 0%; } 18% { offset-distance: 100%; } 36%, 100% { offset-distance: 0%; } }
@keyframes hp-rtt3 { 0% { offset-distance: 0%; } 45% { offset-distance: 100%; } 90%, 100% { offset-distance: 0%; } }
@media (prefers-reduced-motion: reduce) { .hp-rtt .p { display: none; } }
</style>
<svg class="hp-rtt" viewBox="0 0 360 160" role="img" aria-label="東京から大阪までの往復は 10 ミリ秒、シンガポールまでは 70 ミリ秒、フランクフルトまでは 230 ミリ秒（例の値）">
  <text x="10" y="80">東京</text>
  <line class="line" x1="70" y1="30" x2="140" y2="30"/><circle class="end" cx="140" cy="30" r="5"/><text x="150" y="30">大阪 10 ms</text>
  <line class="line" x1="70" y1="80" x2="210" y2="80"/><circle class="end" cx="210" cy="80" r="5"/><text x="220" y="80">シンガポール 70 ms</text>
  <line class="line" x1="70" y1="130" x2="290" y2="130"/><circle class="end" cx="290" cy="130" r="5"/><text x="232" y="150">フランクフルト 230 ms</text>
  <circle class="p p1" r="5"/><circle class="p p2" r="5"/><circle class="p p3" r="5"/>
</svg>
```

</details>

スライドでは：Slidev には `v-click` があり、クリックごとに要素を順に出せます。スライドの「動き」は CSS のアニメーションよりこちらが向いています。タブ（11.5）はクリックしないと中身が見えないので、発表よりも、あとで読む資料に向いています。11.9 から 11.15 の動く図は、止まった状態でも意味が通るように作っています。スライドで順番に説明したいときは、`v-click` で 1 つずつ出す方が話と合わせやすくなります。

## 12. Mermaid のほかの図

Mermaid にはここまでに出てこなかった図もたくさんあります。使えそうなものをいくつか並べます。

### 12.1. カンバン

```mermaid
kanban
  todo[やること]
    t1[記事を書く]
    t2[図を描く]
  doing[作業中]
    d1[レビュー]
  done[終わり]
    f1[構成を決める]
```

<details>
<summary>ソース</summary>

```text
kanban
  todo[やること]
    t1[記事を書く]
    t2[図を描く]
  doing[作業中]
    d1[レビュー]
  done[終わり]
    f1[構成を決める]
```

</details>

### 12.2. ユーザージャーニー

```mermaid
journey
    title 記事を読む人の体験
    section 探す
      検索する: 3: 読者
      記事を見つける: 4: 読者
    section 読む
      図を見る: 5: 読者
      コードをコピーする: 5: 読者
```

<details>
<summary>ソース</summary>

```text
journey
    title 記事を読む人の体験
    section 探す
      検索する: 3: 読者
      記事を見つける: 4: 読者
    section 読む
      図を見る: 5: 読者
      コードをコピーする: 5: 読者
```

</details>

### 12.3. ブロック図

```mermaid
block
    columns 3
    front["フロント"] api["API"] db[("DB")]
    front --> api
    api --> db
```

<details>
<summary>ソース</summary>

```text
block
    columns 3
    front["フロント"] api["API"] db[("DB")]
    front --> api
    api --> db
```

</details>

### 12.4. アーキテクチャ図

```mermaid
architecture-beta
    group cloud(cloud)[クラウド]
    service web(internet)[Web] in cloud
    service api(server)[API] in cloud
    service db(database)[DB] in cloud
    web:R --> L:api
    api:R --> L:db
```

<details>
<summary>ソース</summary>

```text
architecture-beta
    group cloud(cloud)[クラウド]
    service web(internet)[Web] in cloud
    service api(server)[API] in cloud
    service db(database)[DB] in cloud
    web:R --> L:api
    api:R --> L:db
```

</details>

### 12.5. パケット図

```mermaid
packet
    0-15: "送信元ポート"
    16-31: "宛先ポート"
    32-63: "シーケンス番号"
```

<details>
<summary>ソース</summary>

```text
packet
    0-15: "送信元ポート"
    16-31: "宛先ポート"
    32-63: "シーケンス番号"
```

</details>

### 12.6. ツリーマップ

```mermaid
treemap
"全体"
    "フロント"
        "画面": 40
        "部品": 20
    "バック"
        "API": 30
        "バッチ": 10
```

<details>
<summary>ソース</summary>

```text
treemap
"全体"
    "フロント"
        "画面": 40
        "部品": 20
    "バック"
        "API": 30
        "バッチ": 10
```

</details>

### 12.7. 特性要因図

`ishikawa-beta` で、問題の原因を魚の骨の形に分けて描きます。インデントで階層を表します。

```mermaid
ishikawa-beta
    ビルドが遅い
    コード
        依存が多い
        生成ファイルが大きい
    環境
        キャッシュが効かない
        マシンが古い
    手順
        毎回すべてをビルドする
```

<details>
<summary>ソース</summary>

```text
ishikawa-beta
    ビルドが遅い
    コード
        依存が多い
        生成ファイルが大きい
    環境
        キャッシュが効かない
        マシンが古い
    手順
        毎回すべてをビルドする
```

</details>

### 12.8. ファイルツリー

`treeView-beta` は、インデントか罫線の文字からファイルツリーを描きます。`##` のあとは説明として表示されます。既定の文字色は黒で、ダークモードでは読めないので、`config` で色を決めています。

```mermaid
---
config:
  themeVariables:
    treeView:
      labelColor: "#3b82f6"
      lineColor: "#888888"
      descriptionColor: "#10b981"
---
treeView-beta
    my-site/
        src/
            pages/
            content/ ## 記事の Markdown
        public/
        package.json
```

<details>
<summary>ソース</summary>

```text
---
config:
  themeVariables:
    treeView:
      labelColor: "#3b82f6"
      lineColor: "#888888"
      descriptionColor: "#10b981"
---
treeView-beta
    my-site/
        src/
            pages/
            content/ ## 記事の Markdown
        public/
        package.json
```

</details>

### 12.9. ユースケース図

`usecase-beta` で、だれがシステムで何をするかを描きます。

```mermaid
usecase-beta
direction LR
actor User("利用者")
actor Admin("管理者")
systemBoundary "記事サイト"
  Read("記事を読む")
  Search("記事を探す")
  Post("記事を書く")
end
User --> Read
User --> Search
Admin --> Post
```

<details>
<summary>ソース</summary>

```text
usecase-beta
direction LR
actor User("利用者")
actor Admin("管理者")
systemBoundary "記事サイト"
  Read("記事を読む")
  Search("記事を探す")
  Post("記事を書く")
end
User --> Read
User --> Search
Admin --> Post
```

</details>

### 12.10. 構文図（レールロード図）

`railroad-ebnf-beta` は、EBNF で書いた文法を線路のような図にします。

```mermaid
railroad-ebnf-beta
title "バージョン番号"
version = number "." number "." number ;
number = digit { digit } ;
digit = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" ;
```

<details>
<summary>ソース</summary>

```text
railroad-ebnf-beta
title "バージョン番号"
version = number "." number "." number ;
number = digit { digit } ;
digit = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" ;
```

</details>

### 12.11. C4 のコンテキスト図

`C4Context` で、システムと利用者、外部のシステムの関係を C4 モデルの形で描きます。

```mermaid
C4Context
  title 記事サイトのコンテキスト
  Person(reader, "読者", "記事を読む人")
  System(site, "記事サイト", "Astro で作った静的サイト")
  System_Ext(feed, "RSS リーダー", "フィードを読むアプリ")
  Rel(reader, site, "読む")
  Rel(feed, site, "フィードを取る")
```

<details>
<summary>ソース</summary>

```text
C4Context
  title 記事サイトのコンテキスト
  Person(reader, "読者", "記事を読む人")
  System(site, "記事サイト", "Astro で作った静的サイト")
  System_Ext(feed, "RSS リーダー", "フィードを読むアプリ")
  Rel(reader, site, "読む")
  Rel(feed, site, "フィードを取る")
```

</details>

スライドでは：Slidev も同じ Mermaid のソースを描けます。ただしこの節の図は文字が小さくなりやすいので、カンバンやブロック図のように、要素の少ない図が向いています。

## 13. うまくいかないこと

- `<style>` のクラス名を短くしすぎると、ほかの部分にも効いてしまいます。例ごとに `hp-` のような接頭辞を付けると安全です。
- 色を `#000` や `#fff` のように固定すると、ダークモードで見えなくなります。線と文字は `currentColor`、塗りは半透明にします。
- 白や黒の文字を色の上に載せるときは、その色が両方のモードで十分濃いかを確かめます。
- 横に長い図はスマートフォンの画面からはみ出します。折り返す（`flex-wrap`、`auto-fit`）か、`overflow-x: auto` で横スクロールにします。
- Mermaid の図の種類によっては、日本語のラベルが通りません。サンキー図は英語のラベルしか受け付けず、XY グラフの軸のラベルは `"7月"` のように引用符で囲む必要があります。
- Mermaid のグラフはダークモードでは既定の色が暗く、区別しにくいものがあります。`config` の `themeVariables` で色を決めておくと、両方のモードで読めます。
- Mermaid の図は横幅に合わせて縮むので、スマートフォンではパケット図やユーザージャーニーの文字が読めないほど小さくなります。C4 のコンテキスト図（12.11）も、スマートフォンでは文字がかなり小さくなります。またダークモードでは、サンキー図の流れの帯がほとんど見えません。こうした図は要素を減らすか、HTML で描き直すと読みやすくなります。
- Mermaid の図のうち、名前に `-beta` が付くもの（`ishikawa-beta`、`treeView-beta`、`usecase-beta`、`railroad-ebnf-beta` など）は、公式のドキュメントでは、書き方がこれから変わることがあるとされています。
- Mermaid の `venn-beta` はこのサイトのダークモードでは文字がほとんど見えませんでした。そのためベン図は CSS で描いたもの（5.7）だけを載せています。
- `<pre>` に罫線の文字（`┌` や `─`）を並べると、このサイトでは文字の幅がそろわず、線がずれました。記号の図は `+`、`-`、`|` で描くと安全です。
- Mermaid の図は配置を自動で決めるので、箱の位置を細かく指定できません。位置が大事な図は HTML や SVG で描きます。
- Mermaid の図はページを開いたあとにブラウザで描かれます。RSS リーダーや一部の外部サービスでは、ソースのまま表示されます。
- 記事の Markdown の中では HTML の途中に空行を入れると、そこで HTML が終わったとみなされます。HTML の例には空行を入れないようにします。
- アニメーションは動きを減らす設定の人には止めます（`prefers-reduced-motion`）。
- `animation-timeline`（11.12）、`@property`（11.10）、`sin()` と `cos()`（3.6）は、このサイトを Chrome で開いて確認しました。ほかのブラウザでは試していません。対応していないブラウザでは、11.12 は `@supports` で囲んでいるので最初からすべて表示されます。11.10 は数え上がらずに 72% を表示し、3.6 は `@supports` で円の代わりに横に並べて表示します。
- 11.10 のように、ページを開いたときに一度だけ動く図は、ページの下の方にあると、読者が見る前に動き終わっています。
- `:hover` で変わる図（11.3、11.7）は、スクリーンに映したスライドでは変化が見えず、タッチ画面ではタップしたときしか変わりません。キーボードやタップでも見えるよう、`:focus` にも同じ変化を付けておきます。

## 14. まとめ

どの描き方を選ぶかの目安です。

- 手早く流れや関係を描くなら Mermaid。
- 見た目を決めたい、文字を大きくしたいなら HTML と CSS。
- 斜めの線や自由な形が要るなら SVG。

どれもテキストなので、記事と同じリポジトリで管理でき、あとから直せます。

## 15. 参考にしたページ

- Mermaid の公式ドキュメント（[特性要因図](https://mermaid.js.org/syntax/ishikawa.html)、[ファイルツリー](https://mermaid.js.org/syntax/treeView.html)、[ユースケース図](https://mermaid.js.org/syntax/usecase.html)、[構文図](https://mermaid.js.org/syntax/railroad.html)、[ベン図](https://mermaid.js.org/syntax/venn.html)、[C4 図](https://mermaid.js.org/syntax/c4.html)）：12 節の図と、13 節で触れたベン図の書き方。
- [Slidev の LaTeX](https://sli.dev/features/latex)：スライドで数式を書く方法。
- [Zenn の html-embed で CSS アニメーションを試した記事](https://zenn.dev/mavericks/articles/zenn-html-embed-css-animation)：スイッチで状態を変える図（11.6）、関係する部分を光らせる図（5.9、5.10、8.4、11.7）、`sin()` と `cos()` による配置（3.6）、`@property` で数を動かす図（11.10）、順に現れる手順（11.11）、スクロールに合わせた動き（11.12）の着想。
- [Zenn の html-embed をいろいろ試した記事](https://zenn.dev/sora_kumo/articles/html-embed-test)：チェックボックスで障害の状態に切り替える図（11.6）、待ち時間を書いた経路（4.6）、リクエストが流れる構成図（11.9）、倍率を添えたベンチマーク（6.14）、`light-dark()` で色を決める方法の着想。
- [衛星のビームを CSS アニメーションで描いた記事](https://zenn.dev/syu_tan/articles/002_zenn_satellite_beam)：SVG の図の中の要素を CSS で動かす考え方（11.8）、順に入れ替わるデプロイ（11.13）、向きを変える矢印（11.14）、届くまでの時間の違い（11.15）の着想。
- [Zenn の html-embed で表を整えた記事](https://zenn.dev/aiforall/articles/1da930529e4452)：列の幅と色を決めた比較表（8.4）の着想。
