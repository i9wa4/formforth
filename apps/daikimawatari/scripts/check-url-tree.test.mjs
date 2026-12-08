import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { builtUrls, forbidden } from './check-url-tree.mjs';

const dist = mkdtempSync(join(tmpdir(), 'url-tree-'));
const put = (file) => { mkdirSync(dirname(join(dist, file)), { recursive: true }); writeFileSync(join(dist, file), 'x'); };
for (const file of ['index.html', 'ja/index.html', 'ja/articles/index.html', 'ja/articles/a/index.html', 'ja/slides/d/assets/x.js', 'ja/slides/d/index.html', 'articles/assets/img.png']) put(file);
test.after(() => rmSync(dist, { recursive: true, force: true }));

test('built URLs are the folders that hold an index.html', () => {
  assert.deepEqual(builtUrls(dist), ['/', '/ja/', '/ja/articles/', '/ja/articles/a/', '/ja/slides/d/']);
});

test('the old trees are allowed to hold the article images only', () => {
  assert.deepEqual(forbidden(dist), []);
  put('articles/ja/a/index.html');
  put('rss.xml');
  put('og/articles/ja/a.png');
  put('_redirects');
  assert.deepEqual(forbidden(dist).sort(), ['/_redirects', '/articles/ja/a/index.html', '/og/articles/ja/a.png', '/rss.xml']);
});
