import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const app = resolve(import.meta.dirname, '..');
const guard = join(app, 'scripts', 'check-page-contract.mjs');
const fixture = mkdtempSync(join(tmpdir(), 'daiki-draft-guard-'));
const article = join(fixture, 'src', 'content', 'ja', 'articles', 'My-Draft.md');
const detail = join(fixture, 'dist', 'ja', 'articles', 'my-draft', 'index.html');
const index = join(fixture, 'dist', 'ja', 'articles', 'index.html');
const rss = join(fixture, 'dist', 'ja', 'rss.xml');
let originalIndex;
let originalRss;

before(() => {
  for (const relative of ['dist/index.html', 'dist/ja/index.html', 'dist/en/index.html', 'dist/ja/articles/index.html', 'dist/ja/rss.xml', 'dist/en/rss.xml', ...['dist', 'public'].flatMap((root) => ['Black', 'White'].map((colour) => `${root}/brand/linkedin/InBug-${colour}.png`))]) {
    const target = join(fixture, relative);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(join(app, relative), target);
  }
  mkdirSync(dirname(article), { recursive: true });
  writeFileSync(article, '---\ntitle: Draft\ndescription: Draft\npublishedAt: 2026-01-01\ndraft: true\n---\n\nDraft body.\n');
  originalIndex = readFileSync(index, 'utf8');
  originalRss = readFileSync(rss, 'utf8');
});

after(() => rmSync(fixture, { recursive: true, force: true }));

const runGuard = () => spawnSync(process.execPath, [guard], { cwd: fixture, encoding: 'utf8' });

for (const [surface, inject, expected] of [
  ['detail', () => { mkdirSync(dirname(detail), { recursive: true }); writeFileSync(detail, 'leaked'); }, 'Draft article has a detail page'],
  ['index', () => writeFileSync(index, `${originalIndex}<a href="/ja/articles/my-draft/">Leaked</a>`), 'Draft article is linked from the index'],
  ['RSS', () => writeFileSync(rss, `${originalRss}<link>https://daikimawatari.formforth.com/ja/articles/my-draft/</link>`), 'Draft article appears in RSS'],
]) {
  test(`mixed-case draft filename: ${surface} leak fails`, () => {
    rmSync(detail, { force: true });
    writeFileSync(index, originalIndex);
    writeFileSync(rss, originalRss);
    inject();
    const result = runGuard();
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, new RegExp(expected));
  });
}

test('draft: false with a trailing YAML comment is treated as published', () => {
  rmSync(detail, { force: true });
  writeFileSync(index, originalIndex);
  writeFileSync(rss, originalRss);
  writeFileSync(article, '---\ntitle: Published\ndescription: Published\npublishedAt: 2026-01-01\ndraft: false # reviewed\n---\n\nPublished body.\n');
  mkdirSync(dirname(detail), { recursive: true });
  writeFileSync(detail, 'published');
  const result = runGuard();
  assert.equal(result.status, 0, result.stderr);
});

for (const [name, key, indent] of [
  ['bare', 'slug', ''],
  ['double-quoted', '"slug"', ''],
  ['single-quoted', "'slug'", ''],
  ['indented double-quoted', '"slug"', '  '],
]) {
  test(`${name} top-level slug key is rejected`, () => {
    rmSync(detail, { force: true });
    writeFileSync(index, originalIndex);
    writeFileSync(rss, originalRss);
    const fields = ['title: Draft', 'description: Draft', 'publishedAt: 2026-01-01', 'draft: true', `${key}: custom`];
    writeFileSync(article, `---\n${fields.map((field) => `${indent}${field}`).join('\n')}\n---\n\nDraft body.\n`);
    const result = runGuard();
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Custom article slug is unsupported by draft guard/);
  });
}

test('comments and scalar text containing slug are not custom slug keys', () => {
  rmSync(detail, { force: true });
  writeFileSync(index, originalIndex);
  writeFileSync(rss, originalRss);
  writeFileSync(article, '---\ntitle: "slug: harmless"\ndescription: |\n  slug: harmless\n  "slug": harmless\npublishedAt: 2026-01-01\n"draft": false # reviewed\n# "slug": ignored\n---\n\nPublished body.\n');
  mkdirSync(dirname(detail), { recursive: true });
  writeFileSync(detail, 'published');
  const result = runGuard();
  assert.equal(result.status, 0, result.stderr);
});

test('duplicate YAML keys fail as they do in Astro frontmatter parsing', () => {
  rmSync(detail, { force: true });
  writeFileSync(index, originalIndex);
  writeFileSync(rss, originalRss);
  writeFileSync(article, '---\ntitle: Draft\ndescription: Draft\npublishedAt: 2026-01-01\ndraft: true\nslug: first\nslug: second\n---\n\nDraft body.\n');
  const result = runGuard();
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /duplicated mapping key/);
});
