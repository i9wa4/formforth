import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NEUTRAL_JA, fallbackStrings, origin, switchFor, twinMap, validatePairs } from '../src/lib/lang-pairs.mjs';

const page = (url, lang, pair, extra = {}) => ({ section: 'articles', url, lang, pair, draft: false, ...extra });
const ja = page('/articles/ja/a/', 'ja', 'k');
const en = page('/articles/en/a/', 'en', 'k');

test('a sound pair and pages without a key pass', () => {
  assert.deepEqual(validatePairs([ja, en, page('/articles/ja/solo/', 'ja')]), []);
});

test('a declared key whose twin is missing fails', () => {
  assert.match(validatePairs([ja]).join('\n'), /Pair "k" declared by \/articles\/ja\/a\/ has no published twin/);
});

test('a draft twin counts as no twin and the build fails', () => {
  assert.match(validatePairs([ja, { ...en, draft: true }]).join('\n'), /no published twin \(its twin is a draft\)/);
});

test('a draft that declares a key is ignored', () => {
  assert.deepEqual(validatePairs([ja, en, page('/articles/ja/d/', 'ja', 'other', { draft: true })]), []);
});

test('a key used by three pages fails', () => {
  assert.match(validatePairs([ja, en, page('/articles/ja/b/', 'ja', 'k')]).join('\n'), /Pair key "k" is used by 3 pages/);
});

test('a pair of two pages in the same language fails', () => {
  assert.match(validatePairs([ja, page('/articles/ja/b/', 'ja', 'k')]).join('\n'), /joins two ja pages/);
});

test('a pair across sections fails', () => {
  assert.match(validatePairs([ja, { ...en, section: 'slides', url: '/slides/en/a/' }]).join('\n'), /different sections/);
});

test('an empty key fails', () => {
  assert.match(validatePairs([page('/articles/ja/a/', 'ja', ' ')]).join('\n'), /Empty pair key/);
});

test('an unsupported language fails', () => {
  assert.match(validatePairs([page('/articles/fr/a/', 'fr')]).join('\n'), /Unsupported language "fr"/);
});

test('twins are symmetric: A -> B implies B -> A, and nobody is their own twin', () => {
  const twins = twinMap([ja, en, page('/articles/ja/solo/', 'ja')]);
  assert.equal(twins.get(ja.url), en.url);
  assert.equal(twins.get(en.url), ja.url);
  assert.equal(twins.has('/articles/ja/solo/'), false);
  for (const [from, to] of twins) assert.notEqual(from, to);
});

test('a twin page links to its twin with absolute hreflang URLs and x-default', () => {
  const sw = switchFor(ja.url, 'ja', twinMap([ja, en]));
  assert.deepEqual(sw.other, { lang: 'en', href: en.url, label: 'English', kind: 'twin' });
  assert.deepEqual(sw.alternates, { ja: `${origin}${ja.url}`, en: `${origin}${en.url}`, 'x-default': `${origin}${en.url}` });
  const back = switchFor(en.url, 'en', twinMap([ja, en]));
  assert.deepEqual(back.alternates, sw.alternates);
  assert.equal(back.other.href, ja.url);
});

test('a page without a twin falls back to the other language list, with no hreflang', () => {
  const none = new Map();
  assert.deepEqual(switchFor('/articles/ja/solo/', 'ja', none), { current: 'ja', other: { lang: 'en', href: '/articles/en/', label: 'English（記事一覧へ）', kind: 'list' }, alternates: null });
  assert.equal(switchFor('/articles/en/solo/', 'en', none).other.label, '日本語（記事一覧へ）');
  assert.equal(switchFor('/slides/ja/deck/', 'ja', none).other.label, 'English（スライド一覧へ）');
  assert.equal(switchFor('/slides/en/deck/', 'en', none).other.label, '日本語（スライド一覧へ）');
  assert.equal(switchFor('/resume/ja/05-genda/', 'ja', none).other.href, '/resume/en/');
  assert.equal(switchFor('/resume/ja/05-genda/', 'ja', none).other.label, 'English（職務経歴書へ）');
});

test('the four fallback strings for articles and slides use full-width parentheses', () => {
  const strings = fallbackStrings();
  for (const label of ['English（記事一覧へ）', '日本語（記事一覧へ）', 'English（スライド一覧へ）', '日本語（スライド一覧へ）']) assert.ok(strings.includes(label), label);
});

test('the per-language list pages are twins of each other', () => {
  const none = new Map();
  assert.equal(switchFor('/articles/ja/', 'ja', none).other.href, '/articles/en/');
  assert.equal(switchFor('/slides/en/', 'en', none).other.href, '/slides/ja/');
  assert.ok(switchFor('/articles/ja/', 'ja', none).alternates);
});

test('the neutral English pages show English as current, link to the Japanese page and carry no hreflang', () => {
  for (const [path, target] of Object.entries(NEUTRAL_JA)) {
    const sw = switchFor(path, 'en', new Map());
    assert.equal(sw.current, 'en');
    assert.deepEqual(sw.other, { lang: 'ja', href: target, label: '日本語', kind: 'neutral' });
    assert.equal(sw.alternates, null);
  }
  assert.equal(NEUTRAL_JA['/'], '/resume/ja/');
});
