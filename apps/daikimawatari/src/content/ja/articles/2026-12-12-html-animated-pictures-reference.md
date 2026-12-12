---
title: "動く図と操作できる図のリファレンス：HTML・CSS・SVG で技術記事とスライドに"
description: "技術記事やスライドで使える、動く図と操作できる図を HTML、CSS、SVG だけで描いた作例集です。手で 1 ステップずつ進める図、流れや順番を動きで見せる図、マウスやキーボードで光る図を、どれもソース付きで載せています。"
publishedAt: "2026-12-12T23:00:00+09:00"
draft: false
listed: true
tags:
  - "diagram"
  - "animation"
  - "ai-generated"
---

## 1. はじめに

[画像ファイルを使わずに描く図のリファレンス](/ja/articles/2026-12-12-html-pictures-reference/)から、動く図と操作できる図をこの記事に分けました。止まった図はあちらに、動きや操作で見せる図はこちらに載せています。

動きは順番や変化を目で追えるようにしたいときに使います。ただし目を引くぶん、記事では控えめにします。動きを減らす設定（`prefers-reduced-motion`）の人には止めて、止まった状態でも意味が通るようにしています。

例はどれも、Astro で作ったこのサイトの上で実際に動いています。記事は Markdown で書き、HTML、インライン SVG、`<style>`、`<script>` はそのまま出力されます。書けるものの詳しい前提は[止まった図の記事の 2 節](/ja/articles/2026-12-12-html-pictures-reference/#2-前提astro-のサイトで書けるもの)にまとめています。

- 例の下の「ソース」を開くと、その例のコードがそのまま見られます。
- スライドで使うときの注意は 5 節、うまくいかないことは 6 節にまとめています。

節の一覧です。

- [2. 手で進める図：dotfiles の変更が Mac に届くまで](#2-手で進める図dotfiles-の変更が-mac-に届くまで)
- [3. 動きで見せる図](#3-動きで見せる図)
- [4. 操作で見せる図](#4-操作で見せる図)
- [5. スライドで使うとき](#5-スライドで使うとき)
- [6. うまくいかないこと](#6-うまくいかないこと)
- [7. 参考にしたページ](#7-参考にしたページ)

## 2. 手で進める図：dotfiles の変更が Mac に届くまで

dotfiles を書き換えても、その変更はすぐには Mac に届きません。flake.nix、flake.lock、/nix/store の世代を順に通ります。[i9wa4/dotfiles](https://github.com/i9wa4/dotfiles) の `nix run '.#update'` と `nix run '.#switch'` を例に、変更がどこで止まり、どこで初めて Mac に効くのかを 1 ステップずつ追う図です。各ステップで、そのステップに関係しない部分を薄くしています。

「再生」で順に進み、「進む」「戻る」で1ステップずつ動かせます。動きを減らす設定のときは自動では進まず、切り替えも一瞬で済ませます。図は入力のうち nixpkgs だけを追います。世代の番号と rev の値は例です。

<style>
.ff-flow { --ff-acc: light-dark(#b45309, #fbbf24); --ff-acc-bg: light-dark(#fef3c7, #422006); --ff-new: light-dark(#047857, #34d399); --ff-new-bg: light-dark(#d1fae5, #052e1f); --ff-box: light-dark(#f5f5f4, #262626); --ff-line: light-dark(#a8a29e, #525252); margin: 1.5rem 0; }
.ff-stage { display: grid; gap: .75rem; padding: 1rem; border: 1px solid var(--ff-line); border-radius: .75rem; }
.ff-label { margin: 0 0 .4rem; font-size: .8rem; color: var(--muted); }
.ff-repo-cards { display: grid; gap: .5rem; }
@media (min-width: 44rem) { .ff-repo-cards { grid-template-columns: repeat(3, 1fr); } .ff-bottom { display: grid; grid-template-columns: 1fr 13rem; gap: .75rem; align-items: start; } }
.ff-card { padding: .5rem .75rem; border: 2px solid var(--ff-line); border-radius: .5rem; background: var(--ff-box); transition: border-color .4s, box-shadow .4s, background-color .4s; }
.ff-card b { display: block; font-family: ui-monospace, monospace; font-size: .9rem; }
.ff-card span { display: block; font-size: .8rem; }
.ff-rev { font-family: ui-monospace, monospace; }
.ff-rev .new, .ff-flow[data-lock="new"] .ff-rev .old { display: none; }
.ff-flow[data-lock="new"] .ff-rev .new { display: inline; color: var(--ff-new); font-weight: bold; }
.ff-mod .edited { display: none; }
.ff-flow[data-mod="1"] .ff-mod .edited { display: inline; color: var(--ff-new); font-weight: bold; }
.ff-cmd { min-height: 1.6rem; padding: .25rem .75rem; border-radius: .4rem; background: light-dark(#1c1917, #0a0a0a); color: #f5f5f4; font-family: ui-monospace, monospace; font-size: .85rem; position: relative; overflow: hidden; }
.ff-cmd::before { content: "$ "; color: #a8a29e; }
.ff-cmd .none { color: #a8a29e; }
.ff-pipe { height: .4rem; border-radius: .2rem; background: var(--ff-box); }
.ff-flow[data-flow="1"] .ff-pipe { background: repeating-linear-gradient(90deg, var(--ff-new) 0 .6rem, transparent .6rem 1.2rem); }
.ff-gens { position: relative; padding-top: 1.9rem; }
.ff-chips { display: flex; gap: .5rem; }
.ff-chip { flex: none; width: 3.75rem; padding: .4rem 0; text-align: center; border: 2px solid var(--ff-line); border-radius: .5rem; background: var(--ff-box); font-size: .85rem; transition: opacity .5s, transform .5s, border-color .4s; }
.ff-chip.g50 { border-color: var(--ff-new); background: var(--ff-new-bg); }
.ff-flow[data-gen50="0"] .ff-chip.g50 { opacity: 0; transform: scale(.6); }
.ff-flow[data-gone="1"] .ff-chip.old { opacity: .35; text-decoration: line-through; border-style: dashed; }
.ff-ptr { position: absolute; top: 0; left: 0; width: 3.75rem; text-align: center; font-family: ui-monospace, monospace; font-size: .8rem; font-weight: bold; color: var(--ff-acc); transform: translateX(calc(var(--i, 3) * 4.25rem)); transition: transform .6s cubic-bezier(.3, .7, .2, 1); }
.ff-ptr::after { content: "↓"; display: block; line-height: 1; }
.ff-mac { padding: .5rem .75rem; border: 2px solid var(--ff-acc); border-radius: .5rem; background: var(--ff-acc-bg); }
.ff-mac b { font-size: 1.1rem; }
.ff-mac .g49, .ff-flow[data-mac="49"] .ff-mac .g50 { display: none; }
.ff-flow[data-mac="49"] .ff-mac .g49 { display: inline; }
.ff-hl { border-color: var(--ff-acc) !important; box-shadow: 0 0 0 3px var(--ff-acc-bg); }
.ff-ctl[hidden] { display: none; }
.ff-ctl { display: flex; flex-wrap: wrap; gap: .5rem; align-items: center; margin: .75rem 0 0; }
.ff-ctl button { padding: .35rem .8rem; border: 1px solid var(--ff-line); border-radius: .4rem; background: var(--ff-box); color: inherit; font: inherit; font-size: .9rem; cursor: pointer; }
.ff-ctl button:focus-visible { outline: 3px solid var(--ff-acc); outline-offset: 2px; }
.ff-ctl output { margin-left: auto; font-variant-numeric: tabular-nums; color: var(--muted); }
.ff-now { margin: .6rem 0 0; padding: .5rem .75rem; border-left: 4px solid var(--ff-acc); background: var(--ff-acc-bg); border-radius: 0 .4rem .4rem 0; }
.ff-now[hidden] { display: none; }
.ff-steps { margin: .75rem 0 0; padding-left: 1.5rem; }
.ff-steps li { padding: .25rem .5rem; border-radius: .4rem; }
.ff-flow.ff-js .ff-steps li { color: var(--muted); }
.ff-flow.ff-js .ff-steps li[aria-current="step"] { color: inherit; background: var(--ff-acc-bg); }
.ff-js [data-z] { transition: opacity .45s; }
.ff-js [data-z].ff-dim { opacity: .3; }
.ff-mac-note { display: block; min-height: 1.2em; margin-top: .2rem; font-size: .8rem; font-weight: bold; color: var(--ff-acc); }
.ff-mac b { display: inline-block; }
@media (prefers-reduced-motion: no-preference) {
  .ff-flow[data-flow="1"] .ff-chip.g50 { animation: ff-build 1.1s ease-out 1; }
  .ff-mac b.ff-flip { animation: ff-flip .6s ease-out 1; }
  .ff-flow[data-flow="1"] .ff-pipe { animation: ff-run .8s linear infinite; }
  .ff-flow .ff-hl { animation: ff-pulse 1.2s ease-out 1; }
}
@keyframes ff-build { from { background: linear-gradient(90deg, var(--ff-new) 0%, transparent 0%); } 70% { background: linear-gradient(90deg, var(--ff-new-bg) 100%, transparent 100%); } }
@keyframes ff-flip { from { transform: rotateX(90deg); } to { transform: none; } }
@keyframes ff-run { to { background-position: 1.2rem 0; } }
@keyframes ff-pulse { from { box-shadow: 0 0 0 10px transparent; } 30% { box-shadow: 0 0 0 6px var(--ff-acc-bg); } }
@media (prefers-reduced-motion: reduce) { .ff-flow * { transition: none !important; } }
</style>
<figure class="ff-flow" data-lock="new" data-mod="1" data-gen50="1" data-gone="0" data-mac="50" data-flow="0" style="--i: 3">
  <div class="ff-stage" aria-hidden="true">
    <div class="ff-repo" data-z="repo">
      <p class="ff-label">dotfiles リポジトリ</p>
      <div class="ff-repo-cards">
        <div class="ff-card ff-nix"><b>flake.nix</b><span>nixpkgs は nixpkgs-unstable を使う</span></div>
        <div class="ff-card ff-lock"><b>flake.lock</b><span class="ff-rev">nixpkgs: <span class="old">rev 1a2b3c4</span><span class="new">rev 5d6e7f8</span></span></div>
        <div class="ff-card ff-mod"><b>nix/ のモジュール</b><span>設定の中身 <span class="edited">（書き換え済み）</span></span></div>
      </div>
    </div>
    <div class="ff-cmd" data-z="cmd"><span class="ff-cmd-text">nix run '.#switch'</span></div>
    <div class="ff-pipe" data-z="pipe"></div>
    <div class="ff-bottom">
      <div class="ff-store" data-z="store">
        <p class="ff-label">/nix/store の世代</p>
        <div class="ff-gens">
          <div class="ff-ptr">system</div>
          <div class="ff-chips"><span class="ff-chip old">47</span><span class="ff-chip old">48</span><span class="ff-chip g49">49</span><span class="ff-chip g50">50</span></div>
        </div>
      </div>
      <div class="ff-mac" data-z="mac"><p class="ff-label">Mac で効いている設定</p><b>世代 <span class="g49">49</span><span class="g50">50</span></b><span class="ff-mac-note"></span></div>
    </div>
  </div>
  <div class="ff-ctl" hidden>
    <button type="button" data-act="restart">最初から</button>
    <button type="button" data-act="prev">戻る</button>
    <button type="button" data-act="play" aria-pressed="false">再生</button>
    <button type="button" data-act="next">進む</button>
    <output aria-live="polite"></output>
  </div>
  <p class="ff-now" aria-hidden="true" hidden></p>
  <ol class="ff-steps">
    <li>変更前の状態です。flake.nix は「nixpkgs-unstable を使う」と書いているだけで、実際にどのコミットを使うかは flake.lock の rev が決めます。Mac の <code>system</code> は世代 49 を指しています。</li>
    <li>nix/ のモジュールを書き換えます。ファイルが変わるだけで、Mac の設定はまだ何も変わりません。</li>
    <li><code>nix run '.#update'</code> を実行すると、flake.lock の nixpkgs の rev が新しいコミットに変わります。flake.nix の nixpkgs の行（nixpkgs-unstable）は変わりません。この dotfiles の update はほかのピンもいくつか書き換えますが、この図では nixpkgs だけを追います。update は有効化をしないので、Mac もまだ変わりません。</li>
    <li><code>nix run '.#switch'</code> を実行すると、<code>darwin-rebuild switch</code> が flake.nix、flake.lock、モジュールから新しいシステムを組み立て、世代 50 として /nix/store に置きます。</li>
    <li><code>system</code> のリンクが世代 49 から 50 に付け替わり、ここで初めて Mac の設定が変わります。世代 49 は消えずに残ります。</li>
    <li>switch が成功したあと、1日より前に作った世代を消します。この例では 47 と 48 が消えます。今使っている 50 と、1日以内に作った 49 は残ります。</li>
    <li>50 で問題が出たら、<code>sudo darwin-rebuild switch --rollback</code> で <code>system</code> を世代 49 に戻せます。49 はもう /nix/store にあるので、組み立て直さずに切り替えるだけです。リポジトリの flake.lock は新しいままで、消えた 47 と 48 には戻れません。</li>
  </ol>
  <figcaption>図が動かない環境では、switch で <code>system</code> を付け替えた直後（5番目）の状態を表示します。</figcaption>
</figure>
<script>
(() => {
  const fig = document.querySelector('.ff-flow');
  if (!fig) return;
  const S = [
    { lock: 'old', mod: '0', gen50: '0', gone: '0', mac: '49', i: 2, flow: '0', cmd: '', hl: [], z: ['repo', 'cmd', 'pipe', 'store', 'mac'], note: '' },
    { mod: '1', hl: ['.ff-mod'], z: ['repo', 'mac'], note: 'まだ変わっていない' },
    { lock: 'new', cmd: "nix run '.#update'", hl: ['.ff-lock'], z: ['repo', 'cmd', 'mac'], note: 'まだ変わっていない' },
    { gen50: '1', flow: '1', cmd: "nix run '.#switch'", hl: ['.ff-chip.g50'], z: ['repo', 'cmd', 'pipe', 'store'], note: 'まだ変わっていない' },
    { i: 3, mac: '50', flow: '0', hl: ['.ff-mac'], z: ['store', 'mac'], note: 'ここで変わる' },
    { gone: '1', hl: ['.ff-chip.old'], z: ['store'], note: '' },
    { i: 2, mac: '49', cmd: 'sudo darwin-rebuild switch --rollback', hl: ['.ff-mac'], z: ['cmd', 'store', 'mac'], note: '前の世代に戻った' },
  ];
  const items = fig.querySelectorAll('.ff-steps li');
  const out = fig.querySelector('output');
  const cmd = fig.querySelector('.ff-cmd-text');
  const play = fig.querySelector('[data-act="play"]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const num = fig.querySelector('.ff-mac b');
  const note = fig.querySelector('.ff-mac-note');
  const now = fig.querySelector('.ff-now');
  let n = 0, timer = null, lastMac = null;
  const render = () => {
    const st = Object.assign({}, ...S.slice(0, n + 1));
    for (const k of ['lock', 'mod', 'gen50', 'gone', 'mac', 'flow']) fig.dataset[k] = st[k];
    fig.style.setProperty('--i', st.i);
    fig.querySelectorAll('[data-z]').forEach((e) => e.classList.toggle('ff-dim', !S[n].z.includes(e.dataset.z)));
    note.textContent = S[n].note;
    if (lastMac !== null && lastMac !== st.mac) { num.classList.remove('ff-flip'); void num.offsetWidth; num.classList.add('ff-flip'); }
    lastMac = st.mac;
    cmd.textContent = st.cmd || '（まだ何も実行していない）';
    cmd.classList.toggle('none', !st.cmd);
    fig.querySelectorAll('.ff-hl').forEach((e) => e.classList.remove('ff-hl'));
    for (const sel of S[n].hl) fig.querySelectorAll(sel).forEach((e) => e.classList.add('ff-hl'));
    items.forEach((li, j) => (j === n ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current')));
    out.textContent = `${n + 1} / ${S.length}`;
    now.textContent = items[n].textContent;
  };
  const stop = () => { clearInterval(timer); timer = null; play.textContent = '再生'; play.setAttribute('aria-pressed', 'false'); };
  const go = (m) => { n = Math.max(0, Math.min(S.length - 1, m)); render(); if (n === S.length - 1) stop(); };
  fig.querySelector('.ff-ctl').addEventListener('click', (e) => {
    const act = e.target.closest('button')?.dataset.act;
    if (act === 'restart') { stop(); go(0); }
    if (act === 'prev') { stop(); go(n - 1); }
    if (act === 'next') { stop(); go(n + 1); }
    if (act === 'play') {
      if (timer) return stop();
      if (n === S.length - 1) go(0);
      play.textContent = '一時停止'; play.setAttribute('aria-pressed', 'true');
      timer = setInterval(() => go(n + 1), reduce.matches ? 6000 : 3500);
    }
  });
  fig.classList.add('ff-js');
  fig.querySelector('.ff-ctl').hidden = false;
  fig.querySelector('figcaption').hidden = true;
  now.hidden = false;
  render();
})();
</script>

この図だけはページの中の `<script>` で動かしています。外部のスクリプトは読み込まず、通信もしません。スクリプトが動かない環境では、5 番目の状態の図と、番号付きの手順の文章が表示されます。

## 3. 動きで見せる図

流れ、順番、変化を、CSS のアニメーションで見せる図です。どれも動きを減らす設定では止まります。

### 3.1. 流れる点線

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

### 3.2. 状態を示す点滅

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

### 3.3. 線に沿って動く点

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

### 3.4. リクエストが流れる構成図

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

### 3.5. 値まで数え上がるメーター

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

### 3.6. 順に現れる手順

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

### 3.7. スクロールに合わせて進むタイムライン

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

### 3.8. 順に入れ替わるデプロイ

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

### 3.9. 順番に振り分けるロードバランサー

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

### 3.10. 届くまでの時間の違い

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

## 4. 操作で見せる図

マウスを乗せる、Tab キーで選ぶ、クリックするといった操作で、図の一部を光らせたり切り替えたりします。スクリプトは使っていません。

### 4.1. マウスを乗せると説明が出る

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

### 4.2. 開いて見る答え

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

### 4.3. タブで切り替える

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

### 4.4. スイッチで図の状態を切り替える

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

### 4.5. 関係する箱を強調する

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

### 4.6. 関係が光る ER 図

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

### 4.7. 読み込み元が光るファイルツリー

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

### 4.8. 行と列が光る比較表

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

## 5. スライドで使うとき

- Slidev には `v-click` があり、クリックごとに要素を順に出せます。スライドの「動き」は CSS のアニメーションよりこちらが向いています。
- 3.4 から 3.10 の動く図は、止まった状態でも意味が通るように作っています。スライドで順番に説明したいときは、`v-click` で 1 つずつ出す方が話と合わせやすくなります。
- 2 の図をスライドで説明するときも、番号付きの手順を `v-click` で 1 つずつ出すと同じ順番で話せます。
- タブ（4.3）はクリックしないと中身が見えないので、発表よりも、あとで読む資料に向いています。
- 4.6 と 4.7 の光る図、4.8 の表は、スライドではマウスを当てないので、光らない状態で見せることになります。

## 6. うまくいかないこと

- アニメーションは動きを減らす設定の人には止めます（`prefers-reduced-motion`）。
- `animation-timeline`（3.7）と `@property`（3.5）は、このサイトを Chrome で開いて確認しました。ほかのブラウザでは試していません。対応していないブラウザでは、3.7 は `@supports` で囲んでいるので最初からすべて表示され、3.5 は数え上がらずに 72% を表示します。
- 3.5 のように、ページを開いたときに一度だけ動く図は、ページの下の方にあると、読者が見る前に動き終わっています。
- `:hover` で変わる図（4.1、4.5）は、スクリーンに映したスライドでは変化が見えず、タッチ画面ではタップしたときしか変わりません。キーボードやタップでも見えるよう、`:focus` にも同じ変化を付けておきます。
- 2 の図は `<script>` で動くので、スクリプトが動かない環境では動きません。その場合も番号付きの手順の文章で読めるようにしています。

## 7. 参考にしたページ

- [Zenn の html-embed で CSS アニメーションを試した記事](https://zenn.dev/mavericks/articles/zenn-html-embed-css-animation)：スイッチで状態を変える図（4.4）、関係する部分を光らせる図（4.5、4.6、4.7、4.8）、`@property` で数を動かす図（3.5）、順に現れる手順（3.6）、スクロールに合わせた動き（3.7）の着想。
- [Zenn の html-embed をいろいろ試した記事](https://zenn.dev/sora_kumo/articles/html-embed-test)：チェックボックスで障害の状態に切り替える図（4.4）、リクエストが流れる構成図（3.4）の着想。
- [衛星のビームを CSS アニメーションで描いた記事](https://zenn.dev/syu_tan/articles/002_zenn_satellite_beam)：SVG の図の中の要素を CSS で動かす考え方（3.3）、順に入れ替わるデプロイ（3.8）、向きを変える矢印（3.9）、届くまでの時間の違い（3.10）の着想。
- [Zenn の html-embed で表を整えた記事](https://zenn.dev/aiforall/articles/1da930529e4452)：列の幅と色を決めた比較表（4.8）の着想。
- 2 の図の update と switch の中身は、i9wa4/dotfiles の [nix/flake-parts/modules/apps.nix](https://github.com/i9wa4/dotfiles/blob/8727e063a7528187b201c04cfb49302d7a450158/nix/flake-parts/modules/apps.nix) と [nix-operations.md](https://github.com/i9wa4/dotfiles/blob/8727e063a7528187b201c04cfb49302d7a450158/.agents/skills/dotfiles/references/nix-operations.md) に合わせています。rollback は [nix-darwin](https://github.com/nix-darwin/nix-darwin) の `darwin-rebuild` の `--rollback` です。
