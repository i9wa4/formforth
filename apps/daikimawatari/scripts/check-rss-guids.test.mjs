import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findGuidProblems, readFrozen } from './check-rss-guids.mjs';

const site = 'https://daikimawatari.formforth.com';
const frozen = [
  { id: 'ja/articles/a', guid: '/articles/a/' },
  { id: 'en/articles/b', guid: '/articles/en/b/' },
  { id: 'ja/slides/d', guid: '/slides/d/' },
];
const item = (link, guid, permalink = false) => `<item><link>${site}${link}</link><guid isPermaLink="${permalink}">${site}${guid}</guid></item>`;
const feed = (...items) => `<rss><channel>${items.join('')}</channel></rss>`;
const ja = (...extra) => feed(item('/ja/articles/a/', '/articles/a/'), item('/ja/slides/d/', '/slides/d/'), ...extra);
const en = feed(item('/en/articles/b/', '/articles/en/b/'));

test('feeds that keep every frozen guid pass, and a new item may use its own URL', () => {
  const result = findGuidProblems({ ja: ja(item('/ja/articles/new/', '/ja/articles/new/', true)), en }, frozen);
  assert.deepEqual(result.problems, []);
  assert.equal(result.kept, 3);
});

test('a frozen item with a new guid fails', () => {
  const xml = feed(item('/ja/articles/a/', '/ja/articles/a/', true), item('/ja/slides/d/', '/slides/d/'));
  assert.match(findGuidProblems({ ja: xml, en }, frozen).problems.join('\n'), /Existing item lost its guid: .*\/articles\/a\//);
});

test('a frozen item in the other language feed fails', () => {
  assert.match(findGuidProblems({ ja: ja(), en: feed() }, [...frozen, { id: 'en/articles/c', guid: '/articles/en/c/' }]).problems.join('\n'), /lost its guid: .*\/articles\/en\/c\//);
});

test('a new item with an opaque guid fails', () => {
  assert.match(findGuidProblems({ ja: ja(item('/ja/articles/new/', '/ja/articles/new/')), en }, frozen).problems.join('\n'), /own URL as a permalink guid/);
});

test('a frozen guid marked as a permalink fails', () => {
  const xml = feed(item('/ja/articles/a/', '/articles/a/', true), item('/ja/slides/d/', '/slides/d/'));
  assert.match(findGuidProblems({ ja: xml, en }, frozen).problems.join('\n'), /must be an opaque id/);
});

test('a frozen item that is no longer published is not required to keep its guid', () => {
  const xml = feed(item('/ja/slides/d/', '/slides/d/'));
  const published = (id) => id !== 'ja/articles/a';
  assert.deepEqual(findGuidProblems({ ja: xml, en }, frozen, published).problems, []);
  assert.match(findGuidProblems({ ja: xml, en }, frozen, () => true).problems.join('\n'), /lost its guid/);
});

test('the frozen file lists 95 items, each with an id and an old path', () => {
  const rows = readFrozen();
  assert.equal(rows.length, 95);
  for (const row of rows) assert.match(`${row.id}\t${row.guid}`, /^(ja|en)\/(articles|slides)\/[^\t]+\t\/(articles|slides)\/[^\t]+\/$/);
});
