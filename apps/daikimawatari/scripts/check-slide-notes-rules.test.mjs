import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findOutputProblems, findSourceProblems } from './check-slide-notes.mjs';

const head = '---\ntitle: Example\ndraft: false\n---\n\n# Example\n\n---\n\n## Slide\n\n';

function problems(body) {
  const dir = mkdtempSync(join(tmpdir(), 'daiki-slide-notes-rules-'));
  try {
    writeFileSync(join(dir, 'example.md'), head + body);
    return findSourceProblems(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

for (const [name, body] of [
  ['"> Note:" quote', '> Note: say this slowly\n'],
  ['"- Note:" list item', '- Note: say this slowly\n'],
  ['"**Note:**" bold label', '**Note:** say this slowly\n'],
  ['"**Note**:" bold label', '**Note**: say this slowly\n'],
  ['"> **Note:**" quoted bold label', '> **Note:** say this slowly\n'],
  ['multi-line aside', '<aside\n  class="notes">\nsay this\n</aside>\n'],
  ['div with class notes', '<div class="notes">say this</div>\n'],
  ['div with a class list containing notes', '<div class="small notes">say this</div>\n'],
  ['台本 heading', '### 台本\n\nsay this\n'],
  ['トークスクリプト heading', '### トークスクリプト（元スライド 5）\n'],
  ['Talk script heading', '### Talk script\n'],
  ['スクリプト heading', '## スクリプト\n'],
  ['bold-only 発表者ノート line', '**発表者ノート**\n\nsay this\n'],
  ['bold-only line with colon', '**発表者ノート:**\n'],
  ['bold-only speaker notes line', '__Speaker notes__\n'],
]) {
  test(`${name} is rejected`, () => {
    assert.equal(problems(body).length, 1, `${name}: ${JSON.stringify(problems(body))}`);
  });
}

for (const [name, body] of [
  ['"## トークスクリプト（5分）" heading', '## トークスクリプト（5分）\n'],
  ['"## 台本: 導入" heading', '## 台本: 導入\n'],
  ['"## スクリプトの書き方" heading (script word at the start)', '## スクリプトの書き方\n'],
  ['"##台本" heading without a space', '##台本\n'],
  ['"### Talk scripts" heading', '### Talk scripts\n'],
  ['"1. Note:" numbered label', '1. Note: say this slowly\n'],
  ['"2) Note:" numbered label', '2) **Note:** say this slowly\n'],
  ['<p> element with class notes', '<p class="notes">say this</p>\n'],
  ['unquoted class=notes', '<div class=notes>say this</div>\n'],
  ['bold-only スクリプト line', '**スクリプト**\n'],
]) {
  test(`${name} is rejected`, () => {
    assert.equal(problems(body).length, 1, `${name}: ${JSON.stringify(problems(body))}`);
  });
}

for (const [name, body] of [
  ['"## シェルスクリプト" heading', '## シェルスクリプト\n'],
  ['"## Pythonスクリプト集" heading', '## Pythonスクリプト集\n'],
  ['"## Shell script tips" heading', '## Shell script tips\n'],
  ['"## 台本" inside a longer word is not at the start', '## 脚本と台本\n'],
  ['<div class="notebook">', '<div class="notebook">x</div>\n'],
  ['"1. Notes about the plan" without a colon', '1. Notes about the plan\n'],
]) {
  test(`${name} passes`, () => {
    assert.deepEqual(problems(body), [], name);
  });
}

test('a note word is still caught anywhere in a heading', () => {
  assert.equal(problems('## 資料: 発表者ノート\n').length, 1);
  assert.equal(problems('## About the speaker notes\n').length, 1);
});

test('ordinary prose near the rules is not rejected', () => {
  assert.deepEqual(problems('Notes are not allowed here.\n\nA note about the slide, not a label.\n\nThis **bold** text mentions a note: nothing else.\n\n- the shell scripts live in `scripts/`\n'), []);
});

test('note syntax inside a four-backtick fence is ignored, and a shorter fence line does not close it', () => {
  assert.deepEqual(problems('````md\n<!-- planted -->\n```\n## 台本\n```\n> Note: x\n````\n'), []);
});

test('note syntax after a four-backtick fence closed is rejected again', () => {
  assert.equal(problems('````md\n<!-- inside -->\n````\n\n<!-- outside -->\n').length, 1);
});

test('note syntax inside a tilde fence is ignored; after it closes it is rejected', () => {
  assert.deepEqual(problems('~~~html\n<!-- planted -->\n~~~\n'), []);
  assert.equal(problems('~~~html\n<!-- inside -->\n~~~\n\n## Talk script\n').length, 1);
});

test('a tilde fence is not closed by backticks and vice versa', () => {
  assert.deepEqual(problems('~~~\n```\n<!-- still inside -->\n~~~\n'), []);
  assert.deepEqual(problems('```\n~~~\n<!-- still inside -->\n```\n'), []);
});

test('ordinary prose that mentions 発表者ノート in built output is not flagged, a note slide title is', () => {
  const dist = mkdtempSync(join(tmpdir(), 'daiki-slide-notes-dist-rules-'));
  try {
    mkdirSync(join(dist, 'deck'));
    writeFileSync(join(dist, 'deck', 'prose.js'), 'const a={note:``,noteHTML:``,title:`2. How we run it`,html:`<p>この資料に発表者ノートはありません</p>`}');
    writeFileSync(join(dist, 'deck', 'index.html'), '<p>発表者ノートは使いません。スピーカーノートも同じです。</p>');
    assert.deepEqual(findOutputProblems(dist), []);
    writeFileSync(join(dist, 'deck', 'slide.js'), 'const a={note:``,title:`発表者ノート（元スライド 5）`}');
    assert.equal(findOutputProblems(dist).length, 1);
    writeFileSync(join(dist, 'deck', 'heading.html'), '<h2 id="x">発表者ノート</h2>');
    assert.equal(findOutputProblems(dist).length, 2);
  } finally {
    rmSync(dist, { recursive: true, force: true });
  }
});
