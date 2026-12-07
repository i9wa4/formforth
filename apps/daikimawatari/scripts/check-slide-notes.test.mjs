import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { findOutputProblems, findSourceProblems } from './check-slide-notes.mjs';

const head = '---\ntitle: Example\ndraft: false\n---\n\n# Example\n';

function deck(body, front = head) {
  const dir = mkdtempSync(join(tmpdir(), 'daiki-slide-notes-'));
  writeFileSync(join(dir, 'example.md'), front + body);
  return dir;
}

test('a clean deck passes, including comment syntax inside code', () => {
  const dir = deck('\n---\n\n## Slide\n\n```html\n<!-- not a note -->\n```\n\nUse `<!--` carefully.\n');
  try { assert.deepEqual(findSourceProblems(dir), []); } finally { rmSync(dir, { recursive: true, force: true }); }
});

for (const [name, body] of [
  ['HTML comment', '\n---\n\n## Slide\n\ntext\n\n<!--\nthe script\n-->\n'],
  ['note slide heading', '\n---\n\n## 発表者ノート（元スライド 5）\n\nscript\n'],
  ['English note heading', '\n---\n\n### Speaker notes\n\nscript\n'],
  ['Note: line', '\n---\n\n## Slide\n\nNote: say this\n'],
  ['notes block', '\n---\n\n## Slide\n\n<aside class="notes">say this</aside>\n'],
]) {
  test(`${name} is rejected`, () => {
    const dir = deck(body);
    try { assert.equal(findSourceProblems(dir).length, 1, name); } finally { rmSync(dir, { recursive: true, force: true }); }
  });
}

test('presenterNotes: true is rejected, false is fine', () => {
  const on = deck('', head.replace('draft: false', 'draft: false\npresenterNotes: true'));
  const off = deck('', head.replace('draft: false', 'draft: false\npresenterNotes: false'));
  try {
    assert.equal(findSourceProblems(on).length, 1);
    assert.deepEqual(findSourceProblems(off), []);
  } finally {
    rmSync(on, { recursive: true, force: true });
    rmSync(off, { recursive: true, force: true });
  }
});

test('presenter note text in built output is rejected', () => {
  const dist = mkdtempSync(join(tmpdir(), 'daiki-slide-notes-dist-'));
  try {
    mkdirSync(join(dist, 'deck'));
    writeFileSync(join(dist, 'deck', 'clean.js'), 'const a={note:``,noteHTML:``,title:`x`}');
    assert.deepEqual(findOutputProblems(dist), []);
    writeFileSync(join(dist, 'deck', 'index.js'), 'const a={note:``,noteHTML:`<p>Hello script</p>`}');
    assert.equal(findOutputProblems(dist).length, 1);
  } finally {
    rmSync(dist, { recursive: true, force: true });
  }
});

test('the command exits non-zero on a planted note and zero on a clean tree', () => {
  const script = join(import.meta.dirname, 'check-slide-notes.mjs');
  const bad = deck('\n---\n\n## Slide\n\n<!-- planted -->\n');
  const good = deck('\n---\n\n## Slide\n\ntext\n');
  try {
    const failed = spawnSync(process.execPath, [script, '--slides', bad, '--dist', join(bad, 'none')], { encoding: 'utf8' });
    assert.notEqual(failed.status, 0);
    assert.match(failed.stderr, /example\.md:\d+: HTML comment/);
    const passed = spawnSync(process.execPath, [script, '--slides', good, '--dist', join(good, 'none')], { encoding: 'utf8' });
    assert.equal(passed.status, 0, passed.stderr);
  } finally {
    rmSync(bad, { recursive: true, force: true });
    rmSync(good, { recursive: true, force: true });
  }
});
