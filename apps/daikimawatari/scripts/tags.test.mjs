import assert from 'node:assert/strict';
import test from 'node:test';
import { groupByTag, tagCounts, tagDescription, tagPageUrls, tagTwins, tagUrl } from '../src/lib/tags.mjs';

const item = (lang, tags, draft = false) => ({ lang, tags, draft });
const items = [item('ja', ['ai', 'genda']), item('ja', ['ai']), item('en', ['ai']), item('en', ['only-en']), item('ja', ['secret'], true)];

test('a tag page exists per language for every tag a published item uses, with no threshold', () => {
  assert.deepEqual(tagPageUrls(items), ['/en/tags/ai/', '/en/tags/only-en/', '/ja/tags/ai/', '/ja/tags/genda/']);
});

test('a draft does not create a tag page', () => {
  assert.equal(tagPageUrls(items).includes('/ja/tags/secret/'), false);
});

test('items are grouped under their tag in their language', () => {
  assert.equal(groupByTag(items).get('ja').get('ai').length, 2);
  assert.equal(groupByTag(items).get('en').get('ai').length, 1);
});

test('the same tag in both languages makes twins, in both directions; a single-language tag has none', () => {
  const twins = tagTwins(items);
  assert.equal(twins.get('/ja/tags/ai/'), '/en/tags/ai/');
  assert.equal(twins.get('/en/tags/ai/'), '/ja/tags/ai/');
  assert.equal(twins.has('/ja/tags/genda/'), false);
  assert.equal(twins.has('/en/tags/only-en/'), false);
});

test('a tag that cannot be a URL fails', () => {
  for (const bad of ['Has Space', 'UPPER', 'a/b', '', 'x_y', '日本語']) assert.throws(() => tagUrl('ja', bad), /Invalid tag/);
  assert.throws(() => tagPageUrls([item('ja', ['Bad Tag'])]), /Invalid tag/);
});

test('the description is one English template', () => {
  assert.equal(tagDescription('vim'), 'Articles and slides tagged vim.');
});

test('the tag list shows each tag of a language with its count, most used first and ties in alphabetical order, drafts left out', () => {
  assert.deepEqual(tagCounts(items, 'ja'), [{ tag: 'ai', count: 2 }, { tag: 'genda', count: 1 }]);
  assert.deepEqual(tagCounts(items, 'en'), [{ tag: 'ai', count: 1 }, { tag: 'only-en' , count: 1 }]);
  assert.deepEqual(tagCounts(items, 'fr'), []);
});
