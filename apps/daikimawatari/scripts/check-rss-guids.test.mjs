import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findGuidProblems, oldItemUrls } from './check-rss-guids.mjs';

const site = 'https://daikimawatari.formforth.com';
const old = ['/', '/articles/', '/articles/a/', '/articles/en/b/', '/articles/assets/x.png', '/slides/', '/slides/d/', '/resume/'];
const item = (guid, permalink = false) => `<item><guid isPermaLink="${permalink}">${guid}</guid></item>`;
const feed = (...items) => `<rss><channel>${items.join('')}</channel></rss>`;

test('old item URLs are the article and deck pages only', () => {
  assert.deepEqual(oldItemUrls(old), ['/articles/a/', '/articles/en/b/', '/slides/d/']);
});

test('a feed that keeps every old guid passes, and a new item may use its own URL', () => {
  const xml = feed(item(`${site}/articles/a/`), item(`${site}/articles/en/b/`, true), item(`${site}/slides/d/`), item(`${site}/articles/ja/new/`, true));
  assert.deepEqual(findGuidProblems(xml, old).problems, []);
});

test('a feed whose old item got a new guid fails', () => {
  const xml = feed(item(`${site}/articles/ja/a/`, true), item(`${site}/articles/en/b/`, true), item(`${site}/slides/d/`));
  assert.match(findGuidProblems(xml, old).problems.join('\n'), /Existing item lost its guid: .*\/articles\/a\//);
});

test('a non-permalink guid that is not an old item fails', () => {
  const xml = feed(item(`${site}/articles/a/`), item(`${site}/articles/en/b/`, true), item(`${site}/slides/d/`), item(`${site}/articles/ja/new/`));
  assert.match(findGuidProblems(xml, old).problems.join('\n'), /not an old item URL/);
});

test('an old item that is no longer published is not required to keep its guid', () => {
  const xml = feed(item(`${site}/articles/en/b/`, true), item(`${site}/slides/d/`));
  const published = (path) => path !== '/articles/a/';
  assert.deepEqual(findGuidProblems(xml, old, published).problems, []);
  // The same feed fails while that item is still published.
  assert.match(findGuidProblems(xml, old, () => true).problems.join('\n'), /Existing item lost its guid: .*\/articles\/a\//);
});
