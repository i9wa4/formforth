import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fallbackStrings, origin, switchFor, twinMap, validatePairs } from '../src/lib/lang-pairs.mjs';

const page = (url, lang, pair, extra = {}) => ({ section: 'articles', url, lang, pair, draft: false, ...extra });
const ja = page('/ja/articles/a/', 'ja', 'k');
const en = page('/en/articles/a/', 'en', 'k');

test('a sound pair and pages without a key pass', () => {
  assert.deepEqual(validatePairs([ja, en, page('/ja/articles/solo/', 'ja')]), []);
});

test('a declared key whose twin is missing fails', () => {
  assert.match(validatePairs([ja]).join('\n'), /Pair "k" declared by \/ja\/articles\/a\/ has no published twin/);
});

test('a draft twin counts as no twin and the build fails', () => {
  assert.match(validatePairs([ja, { ...en, draft: true }]).join('\n'), /no published twin \(its twin is a draft\)/);
});

test('a draft that declares a key is ignored', () => {
  assert.deepEqual(validatePairs([ja, en, page('/ja/articles/d/', 'ja', 'other', { draft: true })]), []);
});

test('a key used by three pages fails', () => {
  assert.match(validatePairs([ja, en, page('/ja/articles/b/', 'ja', 'k')]).join('\n'), /Pair key "k" is used by 3 pages/);
});

test('a pair of two pages in the same language fails', () => {
  assert.match(validatePairs([ja, page('/ja/articles/b/', 'ja', 'k')]).join('\n'), /joins two ja pages/);
});

test('a pair across sections fails', () => {
  assert.match(validatePairs([ja, { ...en, section: 'slides', url: '/en/slides/a/' }]).join('\n'), /different sections/);
});

test('an empty key fails', () => {
  assert.match(validatePairs([page('/ja/articles/a/', 'ja', ' ')]).join('\n'), /Empty pair key/);
});

test('an unsupported language fails', () => {
  assert.match(validatePairs([page('/articles/fr/a/', 'fr')]).join('\n'), /Unsupported language "fr"/);
});

test('twins are symmetric: A -> B implies B -> A, and nobody is their own twin', () => {
  const twins = twinMap([ja, en, page('/ja/articles/solo/', 'ja')]);
  assert.equal(twins.get(ja.url), en.url);
  assert.equal(twins.get(en.url), ja.url);
  assert.equal(twins.has('/ja/articles/solo/'), false);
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
  assert.deepEqual(switchFor('/ja/articles/solo/', 'ja', none), { current: 'ja', other: { lang: 'en', href: '/en/articles/', label: 'English（記事一覧へ）', kind: 'list' }, alternates: null });
  assert.equal(switchFor('/en/articles/solo/', 'en', none).other.label, '日本語（記事一覧へ）');
  assert.equal(switchFor('/ja/slides/deck/', 'ja', none).other.label, 'English（スライド一覧へ）');
  assert.equal(switchFor('/en/slides/deck/', 'en', none).other.label, '日本語（スライド一覧へ）');
  assert.equal(switchFor('/ja/resume/05-genda/', 'ja', none).other.href, '/en/resume/');
  assert.equal(switchFor('/ja/resume/05-genda/', 'ja', none).other.label, 'English（職務経歴書へ）');
});

test('the four fallback strings for articles and slides use full-width parentheses', () => {
  const strings = fallbackStrings();
  for (const label of ['English（記事一覧へ）', '日本語（記事一覧へ）', 'English（スライド一覧へ）', '日本語（スライド一覧へ）']) assert.ok(strings.includes(label), label);
});

test('the per-language list pages are twins of each other', () => {
  const none = new Map();
  assert.equal(switchFor('/ja/articles/', 'ja', none).other.href, '/en/articles/');
  assert.equal(switchFor('/en/slides/', 'en', none).other.href, '/ja/slides/');
  assert.ok(switchFor('/ja/articles/', 'ja', none).alternates);
});

test('the two language tops are twins of each other, with hreflang', () => {
  const ja = switchFor('/ja/', 'ja', new Map());
  assert.deepEqual(ja.other, { lang: 'en', href: '/en/', label: 'English', kind: 'twin' });
  assert.deepEqual(ja.alternates, { ja: `${origin}/ja/`, en: `${origin}/en/`, 'x-default': `${origin}/en/` });
  assert.equal(switchFor('/en/', 'en', new Map()).other.href, '/ja/');
});

test('a page outside the language tree has no fallback', () => {
  assert.throws(() => switchFor('/', 'en', new Map()), /No language fallback for \//);
  assert.throws(() => switchFor('/articles/old/', 'ja', new Map()), /No language fallback/);
});

test('a tag page without a twin falls back to the other language top; one with a twin links to it', () => {
  const none = new Map();
  assert.deepEqual(switchFor('/ja/tags/pivot/', 'ja', none).other, { lang: 'en', href: '/en/', label: 'English（トップへ）', kind: 'list' });
  assert.equal(switchFor('/en/tags/x/', 'en', none).other.label, '日本語（トップへ）');
  const twins = new Map([['/ja/tags/ai/', '/en/tags/ai/'], ['/en/tags/ai/', '/ja/tags/ai/']]);
  const sw = switchFor('/ja/tags/ai/', 'ja', twins);
  assert.equal(sw.other.href, '/en/tags/ai/');
  assert.equal(sw.other.kind, 'twin');
});

// A page with `listed: false` is validated like any published page but never linked by the switcher.
const enUnlisted = { ...en, listed: false };
const jaUnlisted = { ...ja, listed: false };

test('a pair of one listed and one unlisted page is allowed', () => {
  assert.deepEqual(validatePairs([ja, enUnlisted]), []);
  assert.deepEqual(validatePairs([jaUnlisted, en]), []);
});

test('the listed side of a mixed pair has no twin link: the switcher shows the list page', () => {
  const twins = twinMap([ja, enUnlisted]);
  assert.equal(twins.size, 0);
  const sw = switchFor(ja.url, 'ja', twins);
  assert.equal(sw.other.kind, 'list');
  assert.equal(sw.alternates, null);
});

test('a pair of two unlisted pages is still validated', () => {
  assert.deepEqual(validatePairs([jaUnlisted, enUnlisted]), []);
  assert.match(validatePairs([jaUnlisted, { ...jaUnlisted, url: '/ja/articles/b/' }]).join('\n'), /joins two ja pages/);
  assert.match(validatePairs([{ ...jaUnlisted, pair: ' ' }]).join('\n'), /Empty pair key/);
});

test('an unlisted page whose twin is missing fails with the missing-twin message', () => {
  assert.match(validatePairs([jaUnlisted]).join('\n'), /Pair "k" declared by \/ja\/articles\/a\/ has no published twin/);
});
