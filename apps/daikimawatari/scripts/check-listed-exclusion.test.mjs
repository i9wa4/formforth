// Tests of the listed guard in check-page-contract.mjs, in the style of check-draft-exclusion.test.mjs.
// listed: true (default) = in the lists, tag pages, Latest, the feeds and the language switcher.
// listed: false = built at its URL with noindex, in none of those places. draft: true wins: no page at all.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const app = resolve(import.meta.dirname, '..');
const guard = join(app, 'scripts', 'check-page-contract.mjs');
const fixture = mkdtempSync(join(tmpdir(), 'daiki-listed-guard-'));
const article = join(fixture, 'src', 'content', 'ja', 'articles', 'unlisted-note.md');
const detail = join(fixture, 'dist', 'ja', 'articles', 'unlisted-note', 'index.html');
const index = join(fixture, 'dist', 'ja', 'articles', 'index.html');
const latest = join(fixture, 'dist', 'ja', 'index.html');
const rss = join(fixture, 'dist', 'ja', 'rss.xml');
const url = '/ja/articles/unlisted-note/';
const original = {};

before(() => {
  for (const relative of ['dist/index.html', 'dist/ja/index.html', 'dist/en/index.html', 'dist/ja/articles/index.html', 'dist/ja/rss.xml', 'dist/en/rss.xml', ...['dist', 'public'].flatMap((root) => ['Black', 'White'].map((colour) => `${root}/brand/linkedin/InBug-${colour}.png`))]) {
    const target = join(fixture, relative);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(join(app, relative), target);
  }
  mkdirSync(dirname(article), { recursive: true });
  for (const file of [index, latest, rss]) original[file] = readFileSync(file, 'utf8');
});

after(() => rmSync(fixture, { recursive: true, force: true }));

const source = (fields) => writeFileSync(article, `---\ntitle: Unlisted\ndescription: Unlisted\npublishedAt: 2026-01-01\n${fields}\n---\n\nBody.\n`);
const page = (head) => { mkdirSync(dirname(detail), { recursive: true }); writeFileSync(detail, `<html><head>${head}</head><body>unlisted</body></html>`); };
const reset = () => { rmSync(detail, { force: true }); for (const [file, text] of Object.entries(original)) writeFileSync(file, text); };
const runGuard = () => spawnSync(process.execPath, [guard], { cwd: fixture, encoding: 'utf8' });

test('listed: false with a page at its URL, noindex and no link anywhere passes', () => {
  reset();
  source('draft: false\nlisted: false');
  page('<meta name="robots" content="noindex">');
  const result = runGuard();
  assert.equal(result.status, 0, result.stderr);
});

for (const [name, setup, expected] of [
  ['no page at its URL', () => {}, 'Unlisted article has no page at its URL'],
  ['a page without noindex', () => page(''), 'Unlisted article must carry noindex'],
  ['a link in the list', () => { page('<meta name="robots" content="noindex">'); writeFileSync(index, `${original[index]}<a href="${url}">Leaked</a>`); }, 'Unlisted article appears in the list'],
  ['a link in Latest', () => { page('<meta name="robots" content="noindex">'); writeFileSync(latest, `${original[latest]}<a href="${url}">Leaked</a>`); }, 'Unlisted article appears in Latest'],
  ['an item in RSS', () => { page('<meta name="robots" content="noindex">'); writeFileSync(rss, `${original[rss]}<link>https://daikimawatari.formforth.com${url}</link>`); }, 'Unlisted article appears in RSS'],
]) {
  test(`listed: false with ${name} fails`, () => {
    reset();
    source('draft: false\nlisted: false');
    setup();
    const result = runGuard();
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, new RegExp(expected));
  });
}

test('listed: false linking a tag page that is not built fails', () => {
  reset();
  source('draft: false\nlisted: false');
  page('<meta name="robots" content="noindex"><a href="/ja/tags/never-built/">never-built</a>');
  const result = runGuard();
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Unlisted article links to a tag page that is not built: \/ja\/tags\/never-built\//);
});

test('draft: true with listed: false and no page passes (draft wins)', () => {
  reset();
  source('draft: true\nlisted: false');
  const result = runGuard();
  assert.equal(result.status, 0, result.stderr);
});

test('draft: true with listed: false and a page at its URL fails (draft wins)', () => {
  reset();
  source('draft: true\nlisted: false');
  page('<meta name="robots" content="noindex">');
  const result = runGuard();
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Draft article has a detail page/);
});
