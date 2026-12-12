---
title: "dotfiles の変更が Mac に届くまでを動く図で追う：flake.nix、flake.lock、世代"
description: "dotfiles を書き換えても、変更はすぐには Mac に届きません。flake.nix、flake.lock、/nix/store の世代を順に通ります。update と switch と rollback で何がどこで変わるのかを、1ステップずつ動く図で追います。"
publishedAt: "2026-12-12T23:30:00+09:00"
draft: false
listed: false
tags:
  - "nix"
  - "dev-environment"
  - "diagram"
  - "ai-generated"
---

## 1. この記事で分かること

dotfiles を書き換えても、その変更はすぐには Mac に届きません。flake.nix、flake.lock、/nix/store の世代を順に通ります。この記事では [i9wa4/dotfiles](https://github.com/i9wa4/dotfiles) の `nix run '.#update'` と `nix run '.#switch'` を例に、変更がどこで止まり、どこで初めて Mac に効くのかを1ステップずつ図で追います。

## 2. 動く図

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

## 3. 参考

- 図の update と switch の中身は、i9wa4/dotfiles の [nix/flake-parts/modules/apps.nix](https://github.com/i9wa4/dotfiles/blob/8727e063a7528187b201c04cfb49302d7a450158/nix/flake-parts/modules/apps.nix) と [nix-operations.md](https://github.com/i9wa4/dotfiles/blob/8727e063a7528187b201c04cfb49302d7a450158/.agents/skills/dotfiles/references/nix-operations.md) に合わせています。
- rollback は [nix-darwin](https://github.com/nix-darwin/nix-darwin) の `darwin-rebuild` の `--rollback` です。
