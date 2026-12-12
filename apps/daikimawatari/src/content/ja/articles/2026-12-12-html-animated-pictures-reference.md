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

<details>
<summary>すべての図の一覧</summary>

- 3. 動きで見せる図
  - [3.1. 流れる点線](#31-流れる点線)
  - [3.2. 状態を示す点滅](#32-状態を示す点滅)
  - [3.3. 線に沿って動く点](#33-線に沿って動く点)
  - [3.4. リクエストが流れる構成図](#34-リクエストが流れる構成図)
  - [3.5. 値まで数え上がるメーター](#35-値まで数え上がるメーター)
  - [3.6. 順に現れる手順](#36-順に現れる手順)
  - [3.7. スクロールに合わせて進むタイムライン](#37-スクロールに合わせて進むタイムライン)
  - [3.8. 順に入れ替わるデプロイ](#38-順に入れ替わるデプロイ)
  - [3.9. 順番に振り分けるロードバランサー](#39-順番に振り分けるロードバランサー)
  - [3.10. 届くまでの時間の違い](#310-届くまでの時間の違い)
  - [3.11. CI のパイプラインの進み方](#311-ci-のパイプラインの進み方)
  - [3.12. ターミナルに打ち込むコマンド](#312-ターミナルに打ち込むコマンド)
  - [3.13. ブルーグリーンの切り替え](#313-ブルーグリーンの切り替え)
  - [3.14. キャッシュのヒットとミス](#314-キャッシュのヒットとミス)
  - [3.15. キューがたまって捌ける](#315-キューがたまって捌ける)
  - [3.16. リトライと指数バックオフ](#316-リトライと指数バックオフ)
  - [3.17. サーキットブレーカーの状態](#317-サーキットブレーカーの状態)
  - [3.18. トークンバケットのレート制限](#318-トークンバケットのレート制限)
  - [3.19. Git のブランチとマージ](#319-git-のブランチとマージ)
  - [3.20. DNS の名前解決](#320-dns-の名前解決)
  - [3.21. 障害が広がる順番](#321-障害が広がる順番)
  - [3.22. コードの行を順に強調する](#322-コードの行を順に強調する)
- 4. 操作で見せる図
  - [4.1. マウスを乗せると説明が出る](#41-マウスを乗せると説明が出る)
  - [4.2. 開いて見る答え](#42-開いて見る答え)
  - [4.3. タブで切り替える](#43-タブで切り替える)
  - [4.4. スイッチで図の状態を切り替える](#44-スイッチで図の状態を切り替える)
  - [4.5. 関係する箱を強調する](#45-関係する箱を強調する)
  - [4.6. 関係が光る ER 図](#46-関係が光る-er-図)
  - [4.7. 読み込み元が光るファイルツリー](#47-読み込み元が光るファイルツリー)
  - [4.8. 行と列が光る比較表](#48-行と列が光る比較表)
  - [4.9. つまみで動かして比べるビフォー・アフター](#49-つまみで動かして比べるビフォーアフター)
  - [4.10. 手で進めるステップ図（スクリプトなし）](#410-手で進めるステップ図スクリプトなし)

</details>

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

流れ、順番、変化を、CSS のアニメーションで見せる図です。どれも動きを減らす設定では止まります。3.11 からはそれぞれの図の下にスライドでの使い方と気をつけることを添えています。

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

### 3.11. CI のパイプラインの進み方

build、test、deploy が順に緑になっていきます。下の実行は test で赤になり、deploy まで進みません。どこで止まったかを見せたいときに使います。

<style>
.hp-ci { margin: 1rem 0; font-size: .85rem; }
.hp-ci .run { display: grid; grid-template-columns: 3rem repeat(3, minmax(0, 1fr)); gap: .4rem; align-items: center; margin-bottom: .4rem; }
.hp-ci .st { padding: .35rem .25rem; text-align: center; border: 2px solid var(--bd); border-radius: .4rem; background: color-mix(in srgb, var(--bd) 15%, transparent); }
.hp-ci .ok { --bd: #10b981; }
.hp-ci .ok::after { content: " ✓"; }
.hp-ci .ng { --bd: #ef4444; }
.hp-ci .ng::after { content: " ✗"; }
.hp-ci .skip { --bd: color-mix(in srgb, currentColor 35%, transparent); border-style: dashed; background: none; opacity: .6; }
.hp-ci .skip::after { content: "（未実行）"; font-size: .75rem; }
@media (prefers-reduced-motion: no-preference) {
  .hp-ci .s1 { animation: hp-ci-1 6s infinite; }
  .hp-ci .s2 { animation: hp-ci-2 6s infinite; }
  .hp-ci .s3 { animation: hp-ci-3 6s infinite; }
}
@keyframes hp-ci-1 { 0%, 15% { filter: grayscale(1); opacity: .4; } 17%, 100% { filter: none; opacity: 1; } }
@keyframes hp-ci-2 { 0%, 40% { filter: grayscale(1); opacity: .4; } 42%, 100% { filter: none; opacity: 1; } }
@keyframes hp-ci-3 { 0%, 65% { filter: grayscale(1); opacity: .4; } 67%, 100% { filter: none; opacity: 1; } }
</style>
<div class="hp-ci" role="img" aria-label="build、test、deploy の順に進むパイプライン。#41 は3つとも成功し、#42 は test で失敗して deploy は実行されない">
  <div class="run"><b>#41</b><span class="st ok s1">build</span><span class="st ok s2">test</span><span class="st ok s3">deploy</span></div>
  <div class="run"><b>#42</b><span class="st ok s1">build</span><span class="st ng s2">test</span><span class="st skip">deploy</span></div>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-ci { margin: 1rem 0; font-size: .85rem; }
.hp-ci .run { display: grid; grid-template-columns: 3rem repeat(3, minmax(0, 1fr)); gap: .4rem; align-items: center; margin-bottom: .4rem; }
.hp-ci .st { padding: .35rem .25rem; text-align: center; border: 2px solid var(--bd); border-radius: .4rem; background: color-mix(in srgb, var(--bd) 15%, transparent); }
.hp-ci .ok { --bd: #10b981; }
.hp-ci .ok::after { content: " ✓"; }
.hp-ci .ng { --bd: #ef4444; }
.hp-ci .ng::after { content: " ✗"; }
.hp-ci .skip { --bd: color-mix(in srgb, currentColor 35%, transparent); border-style: dashed; background: none; opacity: .6; }
.hp-ci .skip::after { content: "（未実行）"; font-size: .75rem; }
@media (prefers-reduced-motion: no-preference) {
  .hp-ci .s1 { animation: hp-ci-1 6s infinite; }
  .hp-ci .s2 { animation: hp-ci-2 6s infinite; }
  .hp-ci .s3 { animation: hp-ci-3 6s infinite; }
}
@keyframes hp-ci-1 { 0%, 15% { filter: grayscale(1); opacity: .4; } 17%, 100% { filter: none; opacity: 1; } }
@keyframes hp-ci-2 { 0%, 40% { filter: grayscale(1); opacity: .4; } 42%, 100% { filter: none; opacity: 1; } }
@keyframes hp-ci-3 { 0%, 65% { filter: grayscale(1); opacity: .4; } 67%, 100% { filter: none; opacity: 1; } }
</style>
<div class="hp-ci" role="img" aria-label="build、test、deploy の順に進むパイプライン。#41 は3つとも成功し、#42 は test で失敗して deploy は実行されない">
  <div class="run"><b>#41</b><span class="st ok s1">build</span><span class="st ok s2">test</span><span class="st ok s3">deploy</span></div>
  <div class="run"><b>#42</b><span class="st ok s1">build</span><span class="st ng s2">test</span><span class="st skip">deploy</span></div>
</div>
```

</details>

- スライドでは：1 段だけ大きく見せ、`v-click` で段を 1 つずつ緑にすると、話しながら進められます。
- 気をつけること：動きを減らす設定では最後の状態（#41 は成功、#42 は test で失敗）で止まります。色だけに頼らないよう、✓ と ✗ と「未実行」を文字でも出しています。

### 3.12. ターミナルに打ち込むコマンド

コマンドが 1 文字ずつ打ち込まれ、そのあとに結果が 1 行ずつ出ます。CLI の使い方を説明するときに使います。

<style>
.hp-type { margin: 1rem 0; padding: .75rem 1rem; border-radius: .5rem; background: #1c1917; color: #e7e5e4; font-family: ui-monospace, monospace; font-size: .85rem; line-height: 1.7; }
.hp-type .cmd { display: inline-block; overflow: hidden; white-space: nowrap; width: 10ch; vertical-align: bottom; }
.hp-type .ok { color: #34d399; }
@media (prefers-reduced-motion: no-preference) {
  .hp-type .cmd { animation: hp-type-c 7s infinite; }
  .hp-type .o1 { animation: hp-type-1 7s infinite; }
  .hp-type .o2 { animation: hp-type-2 7s infinite; }
  .hp-type .o3 { animation: hp-type-3 7s infinite; }
  .hp-type .o4 { animation: hp-type-4 7s infinite; }
}
@keyframes hp-type-c { 0% { width: 0; animation-timing-function: steps(10, end); } 25%, 100% { width: 10ch; } }
@keyframes hp-type-1 { 0%, 32% { opacity: 0; } 33%, 100% { opacity: 1; } }
@keyframes hp-type-2 { 0%, 41% { opacity: 0; } 42%, 100% { opacity: 1; } }
@keyframes hp-type-3 { 0%, 50% { opacity: 0; } 51%, 100% { opacity: 1; } }
@keyframes hp-type-4 { 0%, 62% { opacity: 0; } 63%, 100% { opacity: 1; } }
</style>
<div class="hp-type" role="img" aria-label="ターミナルで npm test を実行すると、3件のテストが通り、最後に 3 passed と表示される">
  <div><span class="cmd">$ npm test</span></div>
  <div class="o1"><span class="ok">✓</span> parses the config file (12 ms)</div>
  <div class="o2"><span class="ok">✓</span> rejects an empty name (3 ms)</div>
  <div class="o3"><span class="ok">✓</span> writes the report (41 ms)</div>
  <div class="o4">Tests: <span class="ok">3 passed</span>, 3 total</div>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-type { margin: 1rem 0; padding: .75rem 1rem; border-radius: .5rem; background: #1c1917; color: #e7e5e4; font-family: ui-monospace, monospace; font-size: .85rem; line-height: 1.7; }
.hp-type .cmd { display: inline-block; overflow: hidden; white-space: nowrap; width: 10ch; vertical-align: bottom; }
.hp-type .ok { color: #34d399; }
@media (prefers-reduced-motion: no-preference) {
  .hp-type .cmd { animation: hp-type-c 7s infinite; }
  .hp-type .o1 { animation: hp-type-1 7s infinite; }
  .hp-type .o2 { animation: hp-type-2 7s infinite; }
  .hp-type .o3 { animation: hp-type-3 7s infinite; }
  .hp-type .o4 { animation: hp-type-4 7s infinite; }
}
@keyframes hp-type-c { 0% { width: 0; animation-timing-function: steps(10, end); } 25%, 100% { width: 10ch; } }
@keyframes hp-type-1 { 0%, 32% { opacity: 0; } 33%, 100% { opacity: 1; } }
@keyframes hp-type-2 { 0%, 41% { opacity: 0; } 42%, 100% { opacity: 1; } }
@keyframes hp-type-3 { 0%, 50% { opacity: 0; } 51%, 100% { opacity: 1; } }
@keyframes hp-type-4 { 0%, 62% { opacity: 0; } 63%, 100% { opacity: 1; } }
</style>
<div class="hp-type" role="img" aria-label="ターミナルで npm test を実行すると、3件のテストが通り、最後に 3 passed と表示される">
  <div><span class="cmd">$ npm test</span></div>
  <div class="o1"><span class="ok">✓</span> parses the config file (12 ms)</div>
  <div class="o2"><span class="ok">✓</span> rejects an empty name (3 ms)</div>
  <div class="o3"><span class="ok">✓</span> writes the report (41 ms)</div>
  <div class="o4">Tests: <span class="ok">3 passed</span>, 3 total</div>
</div>
```

</details>

- スライドでは：結果まで出た状態で見せ、話すときに 1 行ずつ指すほうが伝わります。
- 気をつけること：文字の幅（`ch`）でコマンドを隠しているので、等幅のフォントでないと途中で切れます。コマンドを変えたら、`10ch` と `steps(10)` を文字数に合わせます。

### 3.13. ブルーグリーンの切り替え

ルーターがリクエストを送る先が今のバージョンのブルーから新しいバージョンのグリーンに切り替わります。ブルーは止めずに残すので、問題があればすぐ戻せます。

<style>
.hp-bg { display: block; width: min(100%, 26rem); margin: 1rem auto; font-size: 13px; }
.hp-bg rect { stroke-width: 2; }
.hp-bg .lb { fill: color-mix(in srgb, currentColor 8%, transparent); stroke: currentColor; }
.hp-bg .blue { fill: color-mix(in srgb, #3b82f6 18%, transparent); stroke: #3b82f6; }
.hp-bg .green { fill: color-mix(in srgb, #10b981 18%, transparent); stroke: #10b981; }
.hp-bg text { fill: currentColor; text-anchor: middle; dominant-baseline: central; }
.hp-bg .line { fill: none; stroke-width: 3; stroke-dasharray: 6 5; }
.hp-bg .to-blue { stroke: #3b82f6; opacity: .2; }
.hp-bg .to-green { stroke: #10b981; }
@media (prefers-reduced-motion: no-preference) {
  .hp-bg .to-blue { animation: hp-bg-b 8s infinite; }
  .hp-bg .to-green { animation: hp-bg-g 8s infinite; }
  .hp-bg .line { animation-name: hp-bg-b, hp-bg-flow; }
  .hp-bg .to-green { animation-name: hp-bg-g, hp-bg-flow; }
  .hp-bg .line { animation-duration: 8s, 1s; animation-iteration-count: infinite; animation-timing-function: step-end, linear; }
}
@keyframes hp-bg-b { 0% { opacity: 1; } 45%, 100% { opacity: .2; } }
@keyframes hp-bg-g { 0% { opacity: .2; } 45%, 100% { opacity: 1; } }
@keyframes hp-bg-flow { to { stroke-dashoffset: -11; } }
</style>
<svg class="hp-bg" viewBox="0 0 360 160" role="img" aria-label="ルーターがリクエストを送る先がブルー（v1）からグリーン（v2）に切り替わる。ブルーは待機したまま残る">
  <rect class="lb" x="10" y="60" width="80" height="40" rx="8"/><text x="50" y="80">ルーター</text>
  <path class="line to-blue" d="M90 80 C150 80 160 35 230 35"/>
  <path class="line to-green" d="M90 80 C150 80 160 125 230 125"/>
  <rect class="blue" x="230" y="12" width="120" height="46" rx="8"/><text x="290" y="28">ブルー（v1）</text><text x="290" y="46" font-size="11">待機、すぐ戻せる</text>
  <rect class="green" x="230" y="102" width="120" height="46" rx="8"/><text x="290" y="118">グリーン（v2）</text><text x="290" y="136" font-size="11">いま受けている</text>
</svg>

<details>
<summary>ソース</summary>

```html
<style>
.hp-bg { display: block; width: min(100%, 26rem); margin: 1rem auto; font-size: 13px; }
.hp-bg rect { stroke-width: 2; }
.hp-bg .lb { fill: color-mix(in srgb, currentColor 8%, transparent); stroke: currentColor; }
.hp-bg .blue { fill: color-mix(in srgb, #3b82f6 18%, transparent); stroke: #3b82f6; }
.hp-bg .green { fill: color-mix(in srgb, #10b981 18%, transparent); stroke: #10b981; }
.hp-bg text { fill: currentColor; text-anchor: middle; dominant-baseline: central; }
.hp-bg .line { fill: none; stroke-width: 3; stroke-dasharray: 6 5; }
.hp-bg .to-blue { stroke: #3b82f6; opacity: .2; }
.hp-bg .to-green { stroke: #10b981; }
@media (prefers-reduced-motion: no-preference) {
  .hp-bg .to-blue { animation: hp-bg-b 8s infinite; }
  .hp-bg .to-green { animation: hp-bg-g 8s infinite; }
  .hp-bg .line { animation-name: hp-bg-b, hp-bg-flow; }
  .hp-bg .to-green { animation-name: hp-bg-g, hp-bg-flow; }
  .hp-bg .line { animation-duration: 8s, 1s; animation-iteration-count: infinite; animation-timing-function: step-end, linear; }
}
@keyframes hp-bg-b { 0% { opacity: 1; } 45%, 100% { opacity: .2; } }
@keyframes hp-bg-g { 0% { opacity: .2; } 45%, 100% { opacity: 1; } }
@keyframes hp-bg-flow { to { stroke-dashoffset: -11; } }
</style>
<svg class="hp-bg" viewBox="0 0 360 160" role="img" aria-label="ルーターがリクエストを送る先がブルー（v1）からグリーン（v2）に切り替わる。ブルーは待機したまま残る">
  <rect class="lb" x="10" y="60" width="80" height="40" rx="8"/><text x="50" y="80">ルーター</text>
  <path class="line to-blue" d="M90 80 C150 80 160 35 230 35"/>
  <path class="line to-green" d="M90 80 C150 80 160 125 230 125"/>
  <rect class="blue" x="230" y="12" width="120" height="46" rx="8"/><text x="290" y="28">ブルー（v1）</text><text x="290" y="46" font-size="11">待機、すぐ戻せる</text>
  <rect class="green" x="230" y="102" width="120" height="46" rx="8"/><text x="290" y="118">グリーン（v2）</text><text x="290" y="136" font-size="11">いま受けている</text>
</svg>
```

</details>

- スライドでは：切り替える前と後の 2 枚に分けると、どこが変わったかを口で説明しやすくなります。
- 気をつけること：動きを減らす設定では切り替えたあとの状態（グリーンが受け、ブルーが待機）で止まります。線の色だけで送る先を示さないよう、箱にも「いま受けている」と書いています。

### 3.14. キャッシュのヒットとミス

1 回目はキャッシュになく、DB まで取りに行って、結果をキャッシュに入れます。2 回目はキャッシュから返すので、すぐに戻ります。時間は説明のための例の値です。

<style>
.hp-cache { display: block; width: min(100%, 26rem); margin: 1rem auto; font-size: 12px; }
.hp-cache rect { fill: color-mix(in srgb, #3b82f6 15%, transparent); stroke: #3b82f6; stroke-width: 2; }
.hp-cache text { fill: currentColor; text-anchor: middle; dominant-baseline: central; }
.hp-cache .lane { stroke: color-mix(in srgb, currentColor 30%, transparent); stroke-width: 2; }
.hp-cache .note { text-anchor: start; font-size: 11px; }
.hp-cache .dot { fill: #f59e0b; opacity: 0; }
@media (prefers-reduced-motion: no-preference) {
  .hp-cache .miss { offset-path: path("M70 40 L170 40 L290 40 L170 40 L70 40"); animation: hp-cache-m 5s linear infinite; }
  .hp-cache .hit { offset-path: path("M70 120 L170 120 L70 120"); animation: hp-cache-h 5s linear infinite; }
}
@keyframes hp-cache-m { 0% { offset-distance: 0%; opacity: 1; } 80% { offset-distance: 100%; opacity: 1; } 81%, 100% { offset-distance: 100%; opacity: 0; } }
@keyframes hp-cache-h { 0% { offset-distance: 0%; opacity: 1; } 22% { offset-distance: 100%; opacity: 1; } 23%, 100% { offset-distance: 100%; opacity: 0; } }
</style>
<svg class="hp-cache" viewBox="0 0 360 170" role="img" aria-label="1回目はキャッシュにないので DB まで行き、結果をキャッシュに入れて 48 ミリ秒で返る。2回目はキャッシュから 2 ミリ秒で返る（例の値）">
  <line class="lane" x1="70" y1="40" x2="290" y2="40"/><line class="lane" x1="70" y1="120" x2="170" y2="120"/>
  <rect x="20" y="22" width="60" height="36" rx="6"/><text x="50" y="40">アプリ</text>
  <rect x="140" y="22" width="70" height="36" rx="6"/><text x="175" y="40">キャッシュ</text>
  <rect x="260" y="22" width="60" height="36" rx="6"/><text x="290" y="40">DB</text>
  <text class="note" x="20" y="76">1 回目：ミス。DB まで行き、キャッシュに入れる（48 ms）</text>
  <rect x="20" y="102" width="60" height="36" rx="6"/><text x="50" y="120">アプリ</text>
  <rect x="140" y="102" width="70" height="36" rx="6"/><text x="175" y="120">キャッシュ</text>
  <text class="note" x="20" y="156">2 回目：ヒット。キャッシュから返す（2 ms）</text>
  <circle class="dot miss" r="6"/><circle class="dot hit" r="6"/>
</svg>

<details>
<summary>ソース</summary>

```html
<style>
.hp-cache { display: block; width: min(100%, 26rem); margin: 1rem auto; font-size: 12px; }
.hp-cache rect { fill: color-mix(in srgb, #3b82f6 15%, transparent); stroke: #3b82f6; stroke-width: 2; }
.hp-cache text { fill: currentColor; text-anchor: middle; dominant-baseline: central; }
.hp-cache .lane { stroke: color-mix(in srgb, currentColor 30%, transparent); stroke-width: 2; }
.hp-cache .note { text-anchor: start; font-size: 11px; }
.hp-cache .dot { fill: #f59e0b; opacity: 0; }
@media (prefers-reduced-motion: no-preference) {
  .hp-cache .miss { offset-path: path("M70 40 L170 40 L290 40 L170 40 L70 40"); animation: hp-cache-m 5s linear infinite; }
  .hp-cache .hit { offset-path: path("M70 120 L170 120 L70 120"); animation: hp-cache-h 5s linear infinite; }
}
@keyframes hp-cache-m { 0% { offset-distance: 0%; opacity: 1; } 80% { offset-distance: 100%; opacity: 1; } 81%, 100% { offset-distance: 100%; opacity: 0; } }
@keyframes hp-cache-h { 0% { offset-distance: 0%; opacity: 1; } 22% { offset-distance: 100%; opacity: 1; } 23%, 100% { offset-distance: 100%; opacity: 0; } }
</style>
<svg class="hp-cache" viewBox="0 0 360 170" role="img" aria-label="1回目はキャッシュにないので DB まで行き、結果をキャッシュに入れて 48 ミリ秒で返る。2回目はキャッシュから 2 ミリ秒で返る（例の値）">
  <line class="lane" x1="70" y1="40" x2="290" y2="40"/><line class="lane" x1="70" y1="120" x2="170" y2="120"/>
  <rect x="20" y="22" width="60" height="36" rx="6"/><text x="50" y="40">アプリ</text>
  <rect x="140" y="22" width="70" height="36" rx="6"/><text x="175" y="40">キャッシュ</text>
  <rect x="260" y="22" width="60" height="36" rx="6"/><text x="290" y="40">DB</text>
  <text class="note" x="20" y="76">1 回目：ミス。DB まで行き、キャッシュに入れる（48 ms）</text>
  <rect x="20" y="102" width="60" height="36" rx="6"/><text x="50" y="120">アプリ</text>
  <rect x="140" y="102" width="70" height="36" rx="6"/><text x="175" y="120">キャッシュ</text>
  <text class="note" x="20" y="156">2 回目：ヒット。キャッシュから返す（2 ms）</text>
  <circle class="dot miss" r="6"/><circle class="dot hit" r="6"/>
</svg>
```

</details>

- スライドでは：ミスとヒットを 2 枚に分け、それぞれの時間を大きな数字で添えると、差が伝わります。
- 気をつけること：点の速さは時間の比に合わせていません。動きを減らす設定では点を出さず、図の中の文で何が起きるかを読めるようにしています。`offset-path` はこのサイトを Chrome で開いて確認しました。

### 3.15. キューがたまって捌ける

アクセスが急に増えるとキューに仕事がたまり、ワーカーを増やすと減っていく様子を、棒を順に伸ばして見せます。数は説明のための例の値です。

<style>
.hp-queue { margin: 1rem 0; font-size: .8rem; }
.hp-queue .bars { display: flex; align-items: flex-end; gap: .35rem; height: 8rem; padding-bottom: .25rem; border-bottom: 2px solid currentColor; }
.hp-queue .bar { flex: 1; height: calc(var(--v) * 1%); border-radius: .25rem .25rem 0 0; background: #3b82f6; transform-origin: bottom; }
.hp-queue .after { background: #10b981; }
.hp-queue .x { display: flex; gap: .35rem; margin-top: .25rem; font-variant-numeric: tabular-nums; }
.hp-queue .x span { flex: 1; text-align: center; }
.hp-queue p { margin: .4rem 0 0; }
.hp-queue .k { display: inline-block; width: .8rem; height: .8rem; margin-right: .25rem; border-radius: .2rem; vertical-align: middle; }
@media (prefers-reduced-motion: no-preference) {
  .hp-queue .bar { animation: hp-queue 6s infinite; animation-delay: calc(var(--i) * .35s - 6s); }
}
@keyframes hp-queue { 0%, 8% { transform: scaleY(0); } 14%, 100% { transform: scaleY(1); } }
</style>
<div class="hp-queue" role="img" aria-label="キューにたまった仕事の数が 10 時から 2、6、12、18 と増え、10時15分にワーカーを 1 台から 3 台に増やすと 14、8、3 と減る（例の値）">
  <div class="bars">
    <span class="bar" style="--v: 11; --i: 0"></span><span class="bar" style="--v: 33; --i: 1"></span><span class="bar" style="--v: 66; --i: 2"></span><span class="bar" style="--v: 100; --i: 3"></span>
    <span class="bar after" style="--v: 77; --i: 4"></span><span class="bar after" style="--v: 44; --i: 5"></span><span class="bar after" style="--v: 16; --i: 6"></span>
  </div>
  <div class="x"><span>10:00</span><span>:05</span><span>:10</span><span>:15</span><span>:20</span><span>:25</span><span>:30</span></div>
  <p><span class="k" style="background: #3b82f6"></span>ワーカー 1 台　<span class="k" style="background: #10b981"></span>10:15 から 3 台</p>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-queue { margin: 1rem 0; font-size: .8rem; }
.hp-queue .bars { display: flex; align-items: flex-end; gap: .35rem; height: 8rem; padding-bottom: .25rem; border-bottom: 2px solid currentColor; }
.hp-queue .bar { flex: 1; height: calc(var(--v) * 1%); border-radius: .25rem .25rem 0 0; background: #3b82f6; transform-origin: bottom; }
.hp-queue .after { background: #10b981; }
.hp-queue .x { display: flex; gap: .35rem; margin-top: .25rem; font-variant-numeric: tabular-nums; }
.hp-queue .x span { flex: 1; text-align: center; }
.hp-queue p { margin: .4rem 0 0; }
.hp-queue .k { display: inline-block; width: .8rem; height: .8rem; margin-right: .25rem; border-radius: .2rem; vertical-align: middle; }
@media (prefers-reduced-motion: no-preference) {
  .hp-queue .bar { animation: hp-queue 6s infinite; animation-delay: calc(var(--i) * .35s - 6s); }
}
@keyframes hp-queue { 0%, 8% { transform: scaleY(0); } 14%, 100% { transform: scaleY(1); } }
</style>
<div class="hp-queue" role="img" aria-label="キューにたまった仕事の数が 10 時から 2、6、12、18 と増え、10時15分にワーカーを 1 台から 3 台に増やすと 14、8、3 と減る（例の値）">
  <div class="bars">
    <span class="bar" style="--v: 11; --i: 0"></span><span class="bar" style="--v: 33; --i: 1"></span><span class="bar" style="--v: 66; --i: 2"></span><span class="bar" style="--v: 100; --i: 3"></span>
    <span class="bar after" style="--v: 77; --i: 4"></span><span class="bar after" style="--v: 44; --i: 5"></span><span class="bar after" style="--v: 16; --i: 6"></span>
  </div>
  <div class="x"><span>10:00</span><span>:05</span><span>:10</span><span>:15</span><span>:20</span><span>:25</span><span>:30</span></div>
  <p><span class="k" style="background: #3b82f6"></span>ワーカー 1 台　<span class="k" style="background: #10b981"></span>10:15 から 3 台</p>
</div>
```

</details>

- スライドでは：棒グラフとして止まった状態で見せても伝わります。増やした時点を矢印で指すと、話の焦点が合います。
- 気をつけること：動きを減らす設定ではすべての棒が伸びた状態で止まります。棒の色だけでなく、下の凡例に台数を書いています。

### 3.16. リトライと指数バックオフ

失敗したら待って試し直し、待つ時間を 1 秒、2 秒、4 秒、8 秒と倍にしていきます。試した時刻を時間の軸の上に順に打っていきます。

<style>
.hp-backoff { position: relative; height: 4.5rem; margin: 1rem .75rem 0; font-size: .75rem; }
.hp-backoff .axis { position: absolute; left: 0; right: 0; top: 1.5rem; border-top: 2px solid currentColor; }
.hp-backoff .try { position: absolute; top: 1.5rem; left: calc(var(--t) / 16 * 100%); translate: -50% -50%; width: .9rem; height: .9rem; border-radius: 50%; background: #ef4444; }
.hp-backoff .try.ok { background: #10b981; }
.hp-backoff .w { position: absolute; top: 0; left: calc(var(--t) / 16 * 100%); translate: -50% 0; white-space: nowrap; opacity: .75; }
.hp-backoff-key { margin: 0 .75rem 1rem; font-size: .75rem; }
.hp-backoff-key i { display: inline-block; width: .7rem; height: .7rem; margin: 0 .2rem 0 .6rem; border-radius: 50%; vertical-align: middle; }
.hp-backoff .try i { position: absolute; top: 1.2rem; left: 50%; translate: -50% 0; white-space: nowrap; font-style: normal; opacity: .75; }
@media (prefers-reduced-motion: no-preference) {
  .hp-backoff .try { animation: hp-backoff 8s infinite; animation-delay: calc(var(--t) / 16 * 5s - 8s); }
}
@keyframes hp-backoff { 0%, 2% { opacity: 0; scale: .3; } 6%, 100% { opacity: 1; scale: 1; } }
</style>
<div class="hp-backoff" role="img" aria-label="0秒、1秒、3秒、7秒に試して失敗し、待ち時間を 1、2、4、8 秒と倍にして、15秒に試して成功する">
  <div class="axis"></div>
  <span class="w" style="--t: 2">2 秒待つ</span><span class="w" style="--t: 5">4 秒</span><span class="w" style="--t: 11">8 秒</span>
  <span class="try" style="--t: 0"><i>0 秒</i></span>
  <span class="try" style="--t: 1"><i>1</i></span>
  <span class="try" style="--t: 3"><i>3</i></span>
  <span class="try" style="--t: 7"><i>7</i></span>
  <span class="try ok" style="--t: 15"><i>15 秒</i></span>
</div>
<p class="hp-backoff-key" aria-hidden="true"><i style="background: #ef4444"></i>失敗<i style="background: #10b981"></i>成功（0 秒と 1 秒の間は 1 秒待つ）</p>

<details>
<summary>ソース</summary>

```html
<style>
.hp-backoff { position: relative; height: 4.5rem; margin: 1rem .75rem 0; font-size: .75rem; }
.hp-backoff .axis { position: absolute; left: 0; right: 0; top: 1.5rem; border-top: 2px solid currentColor; }
.hp-backoff .try { position: absolute; top: 1.5rem; left: calc(var(--t) / 16 * 100%); translate: -50% -50%; width: .9rem; height: .9rem; border-radius: 50%; background: #ef4444; }
.hp-backoff .try.ok { background: #10b981; }
.hp-backoff .w { position: absolute; top: 0; left: calc(var(--t) / 16 * 100%); translate: -50% 0; white-space: nowrap; opacity: .75; }
.hp-backoff-key { margin: 0 .75rem 1rem; font-size: .75rem; }
.hp-backoff-key i { display: inline-block; width: .7rem; height: .7rem; margin: 0 .2rem 0 .6rem; border-radius: 50%; vertical-align: middle; }
.hp-backoff .try i { position: absolute; top: 1.2rem; left: 50%; translate: -50% 0; white-space: nowrap; font-style: normal; opacity: .75; }
@media (prefers-reduced-motion: no-preference) {
  .hp-backoff .try { animation: hp-backoff 8s infinite; animation-delay: calc(var(--t) / 16 * 5s - 8s); }
}
@keyframes hp-backoff { 0%, 2% { opacity: 0; scale: .3; } 6%, 100% { opacity: 1; scale: 1; } }
</style>
<div class="hp-backoff" role="img" aria-label="0秒、1秒、3秒、7秒に試して失敗し、待ち時間を 1、2、4、8 秒と倍にして、15秒に試して成功する">
  <div class="axis"></div>
  <span class="w" style="--t: 2">2 秒待つ</span><span class="w" style="--t: 5">4 秒</span><span class="w" style="--t: 11">8 秒</span>
  <span class="try" style="--t: 0"><i>0 秒</i></span>
  <span class="try" style="--t: 1"><i>1</i></span>
  <span class="try" style="--t: 3"><i>3</i></span>
  <span class="try" style="--t: 7"><i>7</i></span>
  <span class="try ok" style="--t: 15"><i>15 秒</i></span>
</div>
<p class="hp-backoff-key" aria-hidden="true"><i style="background: #ef4444"></i>失敗<i style="background: #10b981"></i>成功（0 秒と 1 秒の間は 1 秒待つ）</p>
```

</details>

- スライドでは：点が増えるのを見せるより、待ち時間（1、2、4、8 秒）を点の間に書いた止まった図のほうが、スライドでは読み取りやすくなります。
- 気をつけること：動きを減らす設定では5 回の試行がすべて並んだ状態で止まります。点の位置は時刻に比例させていますが、アニメーションの速さは実際の秒数とは合わせていません。

### 3.17. サーキットブレーカーの状態

サーキットブレーカーの 3 つの状態を順に光らせ、それぞれで何をするかと、次の状態に移る条件を添えます。半開で試した 1 件が失敗すると、開に戻ります。

<style>
.hp-cb { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.6rem; margin: 1rem 0 .5rem; font-size: .8rem; }
.hp-cb .s { position: relative; padding: .5rem; text-align: center; border: 2px solid currentColor; border-radius: .5rem; }
.hp-cb .s b { display: block; font-size: .9rem; }
.hp-cb .s:not(:last-child)::after { content: "→"; position: absolute; right: -1.35rem; top: 50%; translate: 0 -50%; font-size: 1.1rem; }
.hp-cb-why { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.6rem; margin: 0 0 1rem; font-size: .75rem; opacity: .8; }
@media (prefers-reduced-motion: no-preference) {
  .hp-cb .s { animation: hp-cb 9s infinite; }
  .hp-cb .s2 { animation-delay: -6s; }
  .hp-cb .s3 { animation-delay: -3s; }
}
@keyframes hp-cb { 0%, 33% { border-color: #f59e0b; background: color-mix(in srgb, #f59e0b 22%, transparent); } 34%, 100% { border-color: currentColor; background: none; } }
</style>
<div class="hp-cb" role="img" aria-label="閉はリクエストを通常どおり通し、失敗が続くと開になる。開はすぐに失敗を返し、30秒たつと半開になる。半開は1件だけ試し、成功すると閉に戻り、失敗すると開に戻る">
  <div class="s s1"><b>閉</b>通常どおり通す</div>
  <div class="s s2"><b>開</b>すぐ失敗を返す</div>
  <div class="s s3"><b>半開</b>1 件だけ試す</div>
</div>
<div class="hp-cb-why" aria-hidden="true"><span>失敗が続くと開へ</span><span>30 秒たつと半開へ</span><span>成功で閉、失敗で開へ</span></div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-cb { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.6rem; margin: 1rem 0 .5rem; font-size: .8rem; }
.hp-cb .s { position: relative; padding: .5rem; text-align: center; border: 2px solid currentColor; border-radius: .5rem; }
.hp-cb .s b { display: block; font-size: .9rem; }
.hp-cb .s:not(:last-child)::after { content: "→"; position: absolute; right: -1.35rem; top: 50%; translate: 0 -50%; font-size: 1.1rem; }
.hp-cb-why { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.6rem; margin: 0 0 1rem; font-size: .75rem; opacity: .8; }
@media (prefers-reduced-motion: no-preference) {
  .hp-cb .s { animation: hp-cb 9s infinite; }
  .hp-cb .s2 { animation-delay: -6s; }
  .hp-cb .s3 { animation-delay: -3s; }
}
@keyframes hp-cb { 0%, 33% { border-color: #f59e0b; background: color-mix(in srgb, #f59e0b 22%, transparent); } 34%, 100% { border-color: currentColor; background: none; } }
</style>
<div class="hp-cb" role="img" aria-label="閉はリクエストを通常どおり通し、失敗が続くと開になる。開はすぐに失敗を返し、30秒たつと半開になる。半開は1件だけ試し、成功すると閉に戻り、失敗すると開に戻る">
  <div class="s s1"><b>閉</b>通常どおり通す</div>
  <div class="s s2"><b>開</b>すぐ失敗を返す</div>
  <div class="s s3"><b>半開</b>1 件だけ試す</div>
</div>
<div class="hp-cb-why" aria-hidden="true"><span>失敗が続くと開へ</span><span>30 秒たつと半開へ</span><span>成功で閉、失敗で開へ</span></div>
```

</details>

- スライドでは：状態ごとに 1 枚ずつ光る箱を変えて見せると、`v-click` と同じ順番で話せます。
- 気をつけること：動きを減らす設定ではどの箱も光らない状態で止まります。移る条件は箱の下に文で書いているので、光らなくても読めます。30 秒は説明のための例の値です。

### 3.18. トークンバケットのレート制限

トークンは一定の速さでたまり、リクエストは 1 件ごとに 1 つ使います。まとめて来るとバケットが空になり、その間のリクエストは 429 で断られます。

<style>
.hp-bucket { display: grid; grid-template-columns: 5rem 1fr; gap: .75rem; align-items: end; margin: 1rem 0; font-size: .8rem; }
.hp-bucket .tank { position: relative; height: 7rem; border: 2px solid currentColor; border-top: none; border-radius: 0 0 .5rem .5rem; overflow: hidden; }
.hp-bucket .level { position: absolute; left: 0; right: 0; bottom: 0; height: 100%; background: color-mix(in srgb, #3b82f6 40%, transparent); }
.hp-bucket .tank span { position: absolute; inset: auto 0 .3rem; text-align: center; }
.hp-bucket .log { margin: 0; padding-left: 1.2rem; }
.hp-bucket .log .no { color: light-dark(#b91c1c, #fca5a5); font-weight: 700; }
@media (prefers-reduced-motion: no-preference) {
  .hp-bucket .level { animation: hp-bucket 8s linear infinite; }
}
@keyframes hp-bucket { 0%, 10% { height: 100%; } 16% { height: 0%; } 30% { height: 0%; } 100% { height: 100%; } }
</style>
<div class="hp-bucket" role="img" aria-label="容量5のバケット。5件まとめて来るとトークンが空になり、6件目は 429 で断られる。トークンは1秒に1つずつたまり、5秒で満タンに戻る">
  <div class="tank"><div class="level"></div><span>最大 5</span></div>
  <ol class="log">
    <li>1〜5 件目：トークンを 1 つずつ使って通る</li>
    <li class="no">6 件目：トークンがなく 429 で断る</li>
    <li>1 秒に 1 つずつたまり、5 秒で満タンに戻る</li>
  </ol>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-bucket { display: grid; grid-template-columns: 5rem 1fr; gap: .75rem; align-items: end; margin: 1rem 0; font-size: .8rem; }
.hp-bucket .tank { position: relative; height: 7rem; border: 2px solid currentColor; border-top: none; border-radius: 0 0 .5rem .5rem; overflow: hidden; }
.hp-bucket .level { position: absolute; left: 0; right: 0; bottom: 0; height: 100%; background: color-mix(in srgb, #3b82f6 40%, transparent); }
.hp-bucket .tank span { position: absolute; inset: auto 0 .3rem; text-align: center; }
.hp-bucket .log { margin: 0; padding-left: 1.2rem; }
.hp-bucket .log .no { color: light-dark(#b91c1c, #fca5a5); font-weight: 700; }
@media (prefers-reduced-motion: no-preference) {
  .hp-bucket .level { animation: hp-bucket 8s linear infinite; }
}
@keyframes hp-bucket { 0%, 10% { height: 100%; } 16% { height: 0%; } 30% { height: 0%; } 100% { height: 100%; } }
</style>
<div class="hp-bucket" role="img" aria-label="容量5のバケット。5件まとめて来るとトークンが空になり、6件目は 429 で断られる。トークンは1秒に1つずつたまり、5秒で満タンに戻る">
  <div class="tank"><div class="level"></div><span>最大 5</span></div>
  <ol class="log">
    <li>1〜5 件目：トークンを 1 つずつ使って通る</li>
    <li class="no">6 件目：トークンがなく 429 で断る</li>
    <li>1 秒に 1 つずつたまり、5 秒で満タンに戻る</li>
  </ol>
</div>
```

</details>

- スライドでは：バケットの絵と右の 3 行は、止まった状態でもスライド 1 枚で伝わります。
- 気をつけること：動きを減らす設定では満タンの状態で止まり、右の 3 行で流れを読めるようにしています。容量と速さは説明のための例の値です。

### 3.19. Git のブランチとマージ

main から feature ブランチが分かれ、コミットを重ねてから main に戻ってくる線を、順に引いていきます。線の長さを `pathLength` でそろえて、`stroke-dashoffset` で描いています。

<style>
.hp-git { display: block; width: min(100%, 26rem); margin: 1rem auto; font-size: 12px; }
.hp-git path { fill: none; stroke-width: 3; }
.hp-git .main { stroke: #3b82f6; }
.hp-git .feat { stroke: #10b981; stroke-dasharray: 1; }
.hp-git circle { stroke: var(--bg, #fff); stroke-width: 2; }
.hp-git .m { fill: #3b82f6; }
.hp-git .f { fill: #10b981; }
.hp-git .merge { fill: #f59e0b; }
.hp-git text { fill: currentColor; }
@media (prefers-reduced-motion: no-preference) {
  .hp-git .feat { animation: hp-git-draw 7s infinite; }
  .hp-git .f, .hp-git .merge { animation: hp-git-dot 7s infinite; }
  .hp-git .f2 { animation-name: hp-git-dot2; }
  .hp-git .merge { animation-name: hp-git-dot3; }
}
@keyframes hp-git-draw { 0%, 5% { stroke-dashoffset: 1; } 60%, 100% { stroke-dashoffset: 0; } }
@keyframes hp-git-dot { 0%, 20% { opacity: 0; } 22%, 100% { opacity: 1; } }
@keyframes hp-git-dot2 { 0%, 38% { opacity: 0; } 40%, 100% { opacity: 1; } }
@keyframes hp-git-dot3 { 0%, 60% { opacity: 0; } 62%, 100% { opacity: 1; } }
</style>
<svg class="hp-git" viewBox="0 0 360 120" role="img" aria-label="main から feature ブランチが分かれ、2つのコミットを重ねてから main にマージされる">
  <path class="main" d="M20 90 H340"/>
  <path class="feat" pathLength="1" d="M80 90 C110 90 110 40 140 40 H220 C250 40 250 90 280 90"/>
  <circle class="m" cx="40" cy="90" r="7"/><circle class="m" cx="80" cy="90" r="7"/><circle class="m" cx="200" cy="90" r="7"/>
  <circle class="f" cx="150" cy="40" r="7"/><circle class="f f2" cx="210" cy="40" r="7"/><circle class="merge" cx="280" cy="90" r="8"/>
  <text x="20" y="112">main</text><text x="140" y="20">feature</text><text x="262" y="112">マージ</text>
</svg>

<details>
<summary>ソース</summary>

```html
<style>
.hp-git { display: block; width: min(100%, 26rem); margin: 1rem auto; font-size: 12px; }
.hp-git path { fill: none; stroke-width: 3; }
.hp-git .main { stroke: #3b82f6; }
.hp-git .feat { stroke: #10b981; stroke-dasharray: 1; }
.hp-git circle { stroke: var(--bg, #fff); stroke-width: 2; }
.hp-git .m { fill: #3b82f6; }
.hp-git .f { fill: #10b981; }
.hp-git .merge { fill: #f59e0b; }
.hp-git text { fill: currentColor; }
@media (prefers-reduced-motion: no-preference) {
  .hp-git .feat { animation: hp-git-draw 7s infinite; }
  .hp-git .f, .hp-git .merge { animation: hp-git-dot 7s infinite; }
  .hp-git .f2 { animation-name: hp-git-dot2; }
  .hp-git .merge { animation-name: hp-git-dot3; }
}
@keyframes hp-git-draw { 0%, 5% { stroke-dashoffset: 1; } 60%, 100% { stroke-dashoffset: 0; } }
@keyframes hp-git-dot { 0%, 20% { opacity: 0; } 22%, 100% { opacity: 1; } }
@keyframes hp-git-dot2 { 0%, 38% { opacity: 0; } 40%, 100% { opacity: 1; } }
@keyframes hp-git-dot3 { 0%, 60% { opacity: 0; } 62%, 100% { opacity: 1; } }
</style>
<svg class="hp-git" viewBox="0 0 360 120" role="img" aria-label="main から feature ブランチが分かれ、2つのコミットを重ねてから main にマージされる">
  <path class="main" d="M20 90 H340"/>
  <path class="feat" pathLength="1" d="M80 90 C110 90 110 40 140 40 H220 C250 40 250 90 280 90"/>
  <circle class="m" cx="40" cy="90" r="7"/><circle class="m" cx="80" cy="90" r="7"/><circle class="m" cx="200" cy="90" r="7"/>
  <circle class="f" cx="150" cy="40" r="7"/><circle class="f f2" cx="210" cy="40" r="7"/><circle class="merge" cx="280" cy="90" r="8"/>
  <text x="20" y="112">main</text><text x="140" y="20">feature</text><text x="262" y="112">マージ</text>
</svg>
```

</details>

- スライドでは：線が引かれる動きよりも、ブランチの図を 1 枚見せて、コミットを `v-click` で順に出すほうが、話と合わせやすくなります。
- 気をつけること：動きを減らす設定ではマージまで描き終わった状態で止まります。`pathLength="1"` を付けると、線の長さを測らずに `stroke-dasharray: 1` で描けます。

### 3.20. DNS の名前解決

リゾルバーがルート、TLD、権威サーバーの順に問い合わせ、最後に IP アドレスを返すまでを、矢印を順に光らせて見せます。

<style>
.hp-dns { margin: 1rem 0; font-size: .8rem; }
.hp-dns ol { margin: 0; padding: 0; list-style: none; display: grid; gap: .35rem; }
.hp-dns li { display: grid; grid-template-columns: 1.6rem 1fr; gap: .5rem; align-items: center; padding: .35rem .5rem; border: 2px solid color-mix(in srgb, currentColor 25%, transparent); border-radius: .4rem; }
.hp-dns li b { display: grid; place-items: center; width: 1.5rem; height: 1.5rem; border-radius: 50%; background: #3b82f6; color: #fff; }
.hp-dns code { font-size: .8rem; }
@media (prefers-reduced-motion: no-preference) {
  .hp-dns li { animation: hp-dns 8s infinite; }
  .hp-dns li:nth-child(2) { animation-delay: -6s; }
  .hp-dns li:nth-child(3) { animation-delay: -4s; }
  .hp-dns li:nth-child(4) { animation-delay: -2s; }
}
@keyframes hp-dns { 0%, 25% { border-color: #f59e0b; background: color-mix(in srgb, #f59e0b 18%, transparent); } 26%, 100% { border-color: color-mix(in srgb, currentColor 25%, transparent); background: none; } }
</style>
<div class="hp-dns" role="img" aria-label="リゾルバーがルートサーバーに聞いて .com の担当を知り、TLD サーバーに聞いて example.com の担当を知り、権威サーバーから 203.0.113.10 を受け取って返す">
  <ol>
    <li><b>1</b><span>リゾルバー → ルート：<code>.com</code> の担当はどこか</span></li>
    <li><b>2</b><span>リゾルバー → TLD（<code>.com</code>）：<code>example.com</code> の担当はどこか</span></li>
    <li><b>3</b><span>リゾルバー → 権威サーバー：<code>www.example.com</code> の IP は何か</span></li>
    <li><b>4</b><span>リゾルバー → ブラウザ：<code>203.0.113.10</code> を返す</span></li>
  </ol>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-dns { margin: 1rem 0; font-size: .8rem; }
.hp-dns ol { margin: 0; padding: 0; list-style: none; display: grid; gap: .35rem; }
.hp-dns li { display: grid; grid-template-columns: 1.6rem 1fr; gap: .5rem; align-items: center; padding: .35rem .5rem; border: 2px solid color-mix(in srgb, currentColor 25%, transparent); border-radius: .4rem; }
.hp-dns li b { display: grid; place-items: center; width: 1.5rem; height: 1.5rem; border-radius: 50%; background: #3b82f6; color: #fff; }
.hp-dns code { font-size: .8rem; }
@media (prefers-reduced-motion: no-preference) {
  .hp-dns li { animation: hp-dns 8s infinite; }
  .hp-dns li:nth-child(2) { animation-delay: -6s; }
  .hp-dns li:nth-child(3) { animation-delay: -4s; }
  .hp-dns li:nth-child(4) { animation-delay: -2s; }
}
@keyframes hp-dns { 0%, 25% { border-color: #f59e0b; background: color-mix(in srgb, #f59e0b 18%, transparent); } 26%, 100% { border-color: color-mix(in srgb, currentColor 25%, transparent); background: none; } }
</style>
<div class="hp-dns" role="img" aria-label="リゾルバーがルートサーバーに聞いて .com の担当を知り、TLD サーバーに聞いて example.com の担当を知り、権威サーバーから 203.0.113.10 を受け取って返す">
  <ol>
    <li><b>1</b><span>リゾルバー → ルート：<code>.com</code> の担当はどこか</span></li>
    <li><b>2</b><span>リゾルバー → TLD（<code>.com</code>）：<code>example.com</code> の担当はどこか</span></li>
    <li><b>3</b><span>リゾルバー → 権威サーバー：<code>www.example.com</code> の IP は何か</span></li>
    <li><b>4</b><span>リゾルバー → ブラウザ：<code>203.0.113.10</code> を返す</span></li>
  </ol>
</div>
```

</details>

- スライドでは：4 行の番号付きリストなので、スライドでは `v-click` で 1 行ずつ出せば同じ順番で話せます。
- 気をつけること：動きを減らす設定ではどの行も光らない状態で止まります。キャッシュがあると途中を飛ばしますが、この図では最初の問い合わせだけを描いています。IP アドレスは例示用の範囲のものです。

### 3.21. 障害が広がる順番

DB が止まると、それに頼るサービスが順に赤くなっていきます。どこから壊れ、どこまで影響が届くかを、障害の振り返りで見せるときに使います。

<style>
.hp-cascade { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: .5rem; align-items: center; margin: 1rem 0; font-size: .8rem; text-align: center; }
.hp-cascade span { position: relative; padding: .5rem .25rem; border: 2px solid #ef4444; border-radius: .4rem; background: color-mix(in srgb, #ef4444 18%, transparent); }
.hp-cascade span:not(:first-child)::before { content: "←"; position: absolute; left: -.55rem; top: 50%; translate: -50% -50%; }
.hp-cascade small { display: block; opacity: .8; }
@media (prefers-reduced-motion: no-preference) {
  .hp-cascade span { animation: hp-cascade 8s infinite; }
  .hp-cascade span:nth-child(1) { animation-name: hp-cascade-1; }
  .hp-cascade span:nth-child(2) { animation-name: hp-cascade-2; }
  .hp-cascade span:nth-child(3) { animation-name: hp-cascade-3; }
  .hp-cascade span:nth-child(4) { animation-name: hp-cascade-4; }
}
@keyframes hp-cascade-1 { 0%, 10% { border-color: #10b981; background: color-mix(in srgb, #10b981 15%, transparent); } 12%, 100% { border-color: #ef4444; } }
@keyframes hp-cascade-2 { 0%, 25% { border-color: #10b981; background: color-mix(in srgb, #10b981 15%, transparent); } 27%, 100% { border-color: #ef4444; } }
@keyframes hp-cascade-3 { 0%, 40% { border-color: #10b981; background: color-mix(in srgb, #10b981 15%, transparent); } 42%, 100% { border-color: #ef4444; } }
@keyframes hp-cascade-4 { 0%, 55% { border-color: #10b981; background: color-mix(in srgb, #10b981 15%, transparent); } 57%, 100% { border-color: #ef4444; } }
</style>
<div class="hp-cascade" role="img" aria-label="DB が止まり、DB を使う注文 API、注文 API を使うカート画面、カート画面を使うアプリの順に失敗が広がる">
  <span>DB<small>停止</small></span><span>注文 API<small>タイムアウト</small></span><span>カート画面<small>エラー表示</small></span><span>アプリ<small>購入できない</small></span>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-cascade { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: .5rem; align-items: center; margin: 1rem 0; font-size: .8rem; text-align: center; }
.hp-cascade span { position: relative; padding: .5rem .25rem; border: 2px solid #ef4444; border-radius: .4rem; background: color-mix(in srgb, #ef4444 18%, transparent); }
.hp-cascade span:not(:first-child)::before { content: "←"; position: absolute; left: -.55rem; top: 50%; translate: -50% -50%; }
.hp-cascade small { display: block; opacity: .8; }
@media (prefers-reduced-motion: no-preference) {
  .hp-cascade span { animation: hp-cascade 8s infinite; }
  .hp-cascade span:nth-child(1) { animation-name: hp-cascade-1; }
  .hp-cascade span:nth-child(2) { animation-name: hp-cascade-2; }
  .hp-cascade span:nth-child(3) { animation-name: hp-cascade-3; }
  .hp-cascade span:nth-child(4) { animation-name: hp-cascade-4; }
}
@keyframes hp-cascade-1 { 0%, 10% { border-color: #10b981; background: color-mix(in srgb, #10b981 15%, transparent); } 12%, 100% { border-color: #ef4444; } }
@keyframes hp-cascade-2 { 0%, 25% { border-color: #10b981; background: color-mix(in srgb, #10b981 15%, transparent); } 27%, 100% { border-color: #ef4444; } }
@keyframes hp-cascade-3 { 0%, 40% { border-color: #10b981; background: color-mix(in srgb, #10b981 15%, transparent); } 42%, 100% { border-color: #ef4444; } }
@keyframes hp-cascade-4 { 0%, 55% { border-color: #10b981; background: color-mix(in srgb, #10b981 15%, transparent); } 57%, 100% { border-color: #ef4444; } }
</style>
<div class="hp-cascade" role="img" aria-label="DB が止まり、DB を使う注文 API、注文 API を使うカート画面、カート画面を使うアプリの順に失敗が広がる">
  <span>DB<small>停止</small></span><span>注文 API<small>タイムアウト</small></span><span>カート画面<small>エラー表示</small></span><span>アプリ<small>購入できない</small></span>
</div>
```

</details>

- スライドでは：左から順に `v-click` で赤くしていくと、振り返りの時系列と合わせて話せます。
- 気をつけること：動きを減らす設定ではすべてが赤くなった最後の状態で止まります。色だけでなく、箱の中に何が起きたかを書いています。

### 3.22. コードの行を順に強調する

関数の中で、説明している行に帯を順に動かします。行の横の番号は止まっていても残るので、本文から「2 の行」のように指せます。

<style>
.hp-walk { position: relative; margin: 1rem 0; padding: .6rem 0; border-radius: .5rem; background: color-mix(in srgb, currentColor 6%, transparent); font-family: ui-monospace, monospace; font-size: .8rem; line-height: 1.8; }
.hp-walk div { position: relative; z-index: 1; padding: 0 .75rem 0 2.2rem; white-space: pre; overflow-x: auto; }
.hp-walk div[data-n]::before { content: attr(data-n); position: absolute; left: .6rem; color: #f59e0b; font-weight: 700; }
.hp-walk .band { position: absolute; left: 0; right: 0; top: .6rem; height: 1.8em; background: color-mix(in srgb, #f59e0b 22%, transparent); opacity: 0; }
@media (prefers-reduced-motion: no-preference) {
  .hp-walk .band { opacity: 1; animation: hp-walk 8s infinite; }
}
@keyframes hp-walk { 0%, 24% { translate: 0 1.8em; } 25%, 49% { translate: 0 3.6em; } 50%, 74% { translate: 0 5.4em; } 75%, 100% { translate: 0 7.2em; } }
</style>
<div class="hp-walk" role="img" aria-label="fetchUser 関数の説明。1 でキャッシュを見る、2 でなければ API を呼ぶ、3 で結果をキャッシュに入れる、4 で結果を返す">
  <span class="band"></span>
  <div>async function fetchUser(id) {</div>
  <div data-n="1">  const hit = cache.get(id);</div>
  <div data-n="2">  const user = hit ?? await api.getUser(id);</div>
  <div data-n="3">  if (!hit) cache.set(id, user);</div>
  <div data-n="4">  return user;</div>
  <div>}</div>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-walk { position: relative; margin: 1rem 0; padding: .6rem 0; border-radius: .5rem; background: color-mix(in srgb, currentColor 6%, transparent); font-family: ui-monospace, monospace; font-size: .8rem; line-height: 1.8; }
.hp-walk div { position: relative; z-index: 1; padding: 0 .75rem 0 2.2rem; white-space: pre; overflow-x: auto; }
.hp-walk div[data-n]::before { content: attr(data-n); position: absolute; left: .6rem; color: #f59e0b; font-weight: 700; }
.hp-walk .band { position: absolute; left: 0; right: 0; top: .6rem; height: 1.8em; background: color-mix(in srgb, #f59e0b 22%, transparent); opacity: 0; }
@media (prefers-reduced-motion: no-preference) {
  .hp-walk .band { opacity: 1; animation: hp-walk 8s infinite; }
}
@keyframes hp-walk { 0%, 24% { translate: 0 1.8em; } 25%, 49% { translate: 0 3.6em; } 50%, 74% { translate: 0 5.4em; } 75%, 100% { translate: 0 7.2em; } }
</style>
<div class="hp-walk" role="img" aria-label="fetchUser 関数の説明。1 でキャッシュを見る、2 でなければ API を呼ぶ、3 で結果をキャッシュに入れる、4 で結果を返す">
  <span class="band"></span>
  <div>async function fetchUser(id) {</div>
  <div data-n="1">  const hit = cache.get(id);</div>
  <div data-n="2">  const user = hit ?? await api.getUser(id);</div>
  <div data-n="3">  if (!hit) cache.set(id, user);</div>
  <div data-n="4">  return user;</div>
  <div>}</div>
</div>
```

</details>

- スライドでは：Slidev のコードブロックには、行を順に強調する書き方（`{2|3|4}`）があるので、スライドではそちらを使うほうが簡単です。
- 気をつけること：帯の位置は行の高さ（`line-height: 1.8`）から決めているので、行の高さを変えたら `1.8em` の倍数も合わせます。動きを減らす設定では帯を出さず、番号だけを残します。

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

### 4.9. つまみで動かして比べるビフォー・アフター

右下のつまみを左右にドラッグすると、変更前と変更後の画面の境目が動きます。CSS の `resize` だけで作っていて、スクリプトは使っていません。

<style>
.hp-ba { position: relative; margin: 1rem 0; border: 2px solid currentColor; border-radius: .5rem; overflow: hidden; container-type: inline-size; font-size: .8rem; }
.hp-ba .ui { display: grid; gap: .4rem; width: 100cqw; padding: 1.9rem .75rem .75rem; box-sizing: border-box; }
.hp-ba .after { grid-template-columns: repeat(3, minmax(0, 1fr)); background: color-mix(in srgb, #10b981 10%, transparent); }
.hp-ba .after span { padding: 1rem .25rem; text-align: center; border-radius: .4rem; background: color-mix(in srgb, #10b981 30%, transparent); }
.hp-ba .before-wrap { position: absolute; inset: 0 auto 0 0; width: 50%; min-width: 2rem; max-width: 100%; overflow: hidden; resize: horizontal; border-right: 3px solid #f59e0b; background: var(--background, Canvas); }
.hp-ba .before { height: 100%; background: color-mix(in srgb, #ef4444 8%, transparent); }
.hp-ba .before span { padding: .15rem .4rem; border-bottom: 1px solid color-mix(in srgb, currentColor 25%, transparent); }
.hp-ba .tag { position: absolute; top: .3rem; padding: 0 .4rem; border-radius: .3rem; background: #1c1917; color: #fff; font-size: .7rem; }
</style>
<div class="hp-ba" role="img" aria-label="変更前は商品が縦に並ぶ細い一覧、変更後は3列のカード。境目のつまみをドラッグして比べられる">
  <div class="ui after"><span>商品 A</span><span>商品 B</span><span>商品 C</span><span>商品 D</span><span>商品 E</span><span>商品 F</span></div>
  <span class="tag" style="right: .4rem">変更後</span>
  <div class="before-wrap"><div class="ui before"><span>商品 A</span><span>商品 B</span><span>商品 C</span><span>商品 D</span><span>商品 E</span><span>商品 F</span></div><span class="tag" style="left: .4rem">変更前</span></div>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-ba { position: relative; margin: 1rem 0; border: 2px solid currentColor; border-radius: .5rem; overflow: hidden; container-type: inline-size; font-size: .8rem; }
.hp-ba .ui { display: grid; gap: .4rem; width: 100cqw; padding: 1.9rem .75rem .75rem; box-sizing: border-box; }
.hp-ba .after { grid-template-columns: repeat(3, minmax(0, 1fr)); background: color-mix(in srgb, #10b981 10%, transparent); }
.hp-ba .after span { padding: 1rem .25rem; text-align: center; border-radius: .4rem; background: color-mix(in srgb, #10b981 30%, transparent); }
.hp-ba .before-wrap { position: absolute; inset: 0 auto 0 0; width: 50%; min-width: 2rem; max-width: 100%; overflow: hidden; resize: horizontal; border-right: 3px solid #f59e0b; background: var(--background, Canvas); }
.hp-ba .before { height: 100%; background: color-mix(in srgb, #ef4444 8%, transparent); }
.hp-ba .before span { padding: .15rem .4rem; border-bottom: 1px solid color-mix(in srgb, currentColor 25%, transparent); }
.hp-ba .tag { position: absolute; top: .3rem; padding: 0 .4rem; border-radius: .3rem; background: #1c1917; color: #fff; font-size: .7rem; }
</style>
<div class="hp-ba" role="img" aria-label="変更前は商品が縦に並ぶ細い一覧、変更後は3列のカード。境目のつまみをドラッグして比べられる">
  <div class="ui after"><span>商品 A</span><span>商品 B</span><span>商品 C</span><span>商品 D</span><span>商品 E</span><span>商品 F</span></div>
  <span class="tag" style="right: .4rem">変更後</span>
  <div class="before-wrap"><div class="ui before"><span>商品 A</span><span>商品 B</span><span>商品 C</span><span>商品 D</span><span>商品 E</span><span>商品 F</span></div><span class="tag" style="left: .4rem">変更前</span></div>
</div>
```

</details>

- スライドでは：つまみを動かせないので、変更前と変更後を 2 枚に分けるか、並べて見せます。
- 気をつけること：`resize` のつまみはマウスでつかむ前提です。このサイトを Chrome で開いて確認しました。タッチ画面では試していません。キーボードでは動かせないので、境目が半分の状態でも両方が見えるようにしています。

### 4.10. 手で進めるステップ図（スクリプトなし）

番号を選ぶと、プルリクエストがマージされるまでのどの段階かが光り、下の説明が替わります。`:has()` とラジオボタンだけで作っていて、2 節の図と違ってスクリプトを使いません。

<style>
.hp-step { margin: 1rem 0; font-size: .85rem; }
.hp-step fieldset { display: flex; gap: .4rem; margin: 0 0 .6rem; padding: 0; border: 0; }
.hp-step label { padding: .3rem .7rem; border: 1px solid currentColor; border-radius: 1rem; cursor: pointer; }
.hp-step input { position: absolute; opacity: 0; }
.hp-step label:has(input:checked) { background: #3b82f6; border-color: #3b82f6; color: #fff; }
.hp-step label:has(input:focus-visible) { outline: 2px solid #f59e0b; outline-offset: 2px; }
.hp-step .lane { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: .4rem; text-align: center; }
.hp-step .lane span { padding: .45rem .2rem; border: 2px solid color-mix(in srgb, currentColor 30%, transparent); border-radius: .4rem; transition: background-color .3s, border-color .3s; }
.hp-step .say p { display: none; margin: .5rem 0 0; }
.hp-step:has(#hp-step-1:checked) .lane span:nth-child(1), .hp-step:has(#hp-step-2:checked) .lane span:nth-child(2), .hp-step:has(#hp-step-3:checked) .lane span:nth-child(3), .hp-step:has(#hp-step-4:checked) .lane span:nth-child(4) { border-color: #f59e0b; background: color-mix(in srgb, #f59e0b 22%, transparent); }
.hp-step:has(#hp-step-1:checked) .say p:nth-child(1), .hp-step:has(#hp-step-2:checked) .say p:nth-child(2), .hp-step:has(#hp-step-3:checked) .say p:nth-child(3), .hp-step:has(#hp-step-4:checked) .say p:nth-child(4) { display: block; }
@media (prefers-reduced-motion: reduce) { .hp-step .lane span { transition: none; } }
</style>
<div class="hp-step">
  <fieldset><legend class="sr" style="position: absolute; clip-path: inset(50%)">段階を選ぶ</legend>
    <label><input type="radio" name="hp-step" id="hp-step-1" checked>1</label><label><input type="radio" name="hp-step" id="hp-step-2">2</label><label><input type="radio" name="hp-step" id="hp-step-3">3</label><label><input type="radio" name="hp-step" id="hp-step-4">4</label>
  </fieldset>
  <div class="lane" aria-hidden="true"><span>作成</span><span>レビュー</span><span>CI</span><span>マージ</span></div>
  <div class="say" aria-live="polite"><p>1. ブランチを切ってプルリクエストを作ります。</p><p>2. レビュアーが差分を読み、コメントを付けます。</p><p>3. CI のチェックがすべて緑になるのを待ちます。</p><p>4. 最新の main に対して問題がないことを確かめて、マージします。</p></div>
</div>

<details>
<summary>ソース</summary>

```html
<style>
.hp-step { margin: 1rem 0; font-size: .85rem; }
.hp-step fieldset { display: flex; gap: .4rem; margin: 0 0 .6rem; padding: 0; border: 0; }
.hp-step label { padding: .3rem .7rem; border: 1px solid currentColor; border-radius: 1rem; cursor: pointer; }
.hp-step input { position: absolute; opacity: 0; }
.hp-step label:has(input:checked) { background: #3b82f6; border-color: #3b82f6; color: #fff; }
.hp-step label:has(input:focus-visible) { outline: 2px solid #f59e0b; outline-offset: 2px; }
.hp-step .lane { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: .4rem; text-align: center; }
.hp-step .lane span { padding: .45rem .2rem; border: 2px solid color-mix(in srgb, currentColor 30%, transparent); border-radius: .4rem; transition: background-color .3s, border-color .3s; }
.hp-step .say p { display: none; margin: .5rem 0 0; }
.hp-step:has(#hp-step-1:checked) .lane span:nth-child(1), .hp-step:has(#hp-step-2:checked) .lane span:nth-child(2), .hp-step:has(#hp-step-3:checked) .lane span:nth-child(3), .hp-step:has(#hp-step-4:checked) .lane span:nth-child(4) { border-color: #f59e0b; background: color-mix(in srgb, #f59e0b 22%, transparent); }
.hp-step:has(#hp-step-1:checked) .say p:nth-child(1), .hp-step:has(#hp-step-2:checked) .say p:nth-child(2), .hp-step:has(#hp-step-3:checked) .say p:nth-child(3), .hp-step:has(#hp-step-4:checked) .say p:nth-child(4) { display: block; }
@media (prefers-reduced-motion: reduce) { .hp-step .lane span { transition: none; } }
</style>
<div class="hp-step">
  <fieldset><legend class="sr" style="position: absolute; clip-path: inset(50%)">段階を選ぶ</legend>
    <label><input type="radio" name="hp-step" id="hp-step-1" checked>1</label><label><input type="radio" name="hp-step" id="hp-step-2">2</label><label><input type="radio" name="hp-step" id="hp-step-3">3</label><label><input type="radio" name="hp-step" id="hp-step-4">4</label>
  </fieldset>
  <div class="lane" aria-hidden="true"><span>作成</span><span>レビュー</span><span>CI</span><span>マージ</span></div>
  <div class="say" aria-live="polite"><p>1. ブランチを切ってプルリクエストを作ります。</p><p>2. レビュアーが差分を読み、コメントを付けます。</p><p>3. CI のチェックがすべて緑になるのを待ちます。</p><p>4. 最新の main に対して問題がないことを確かめて、マージします。</p></div>
</div>
```

</details>

- スライドでは：4 段階を `v-click` で順に光らせるほうが向いています。ラジオボタンは、あとで読む資料で読者が自分で進めるときに使います。
- 気をつけること：スクリプトを使わないので、スクリプトが動かない環境でも動きます。ラジオボタンの `name` と `id` は、同じページの中でほかの図と重ならない名前にします。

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
