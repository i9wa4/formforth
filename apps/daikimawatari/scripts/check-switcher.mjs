// Build check on `dist`: every HTML page outside the Slidev decks carries the language line as its first
// element, shows its own language as bold text with aria-current, links the other language to a page that
// exists, and declares hreflang only for real twins (reciprocal, absolute, with x-default).
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fallbackStrings, origin } from '../src/lib/lang-pairs.mjs';

const dist = process.argv[2] ?? 'dist';
// Every page folder, except the Slidev decks (slides/<lang>/<deck>/), which are outside the language line.
const isDeck = (file) => /^slides\/(ja|en)\/[^/]+\/index\.html$/.test(file);
const pages = readdirSync(dist, { recursive: true }).map(String).filter((f) => f.endsWith('index.html') && !isDeck(f));
const pathOf = (file) => `/${file.replace(/index\.html$/, '')}`;
const read = (path) => readFileSync(join(dist, path.slice(1), 'index.html'), 'utf8');
const exists = (path) => existsSync(join(dist, path.slice(1), 'index.html'));

const alternatesOf = (html) => Object.fromEntries([...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]));
const labels = new Set(fallbackStrings());
const stats = { pages: 0, twins: 0, lists: 0, neutral: 0 };

for (const file of pages) {
  const path = pathOf(file);
  const html = readFileSync(join(dist, file), 'utf8');
  const lang = /<html[^>]*\blang="([^"]+)"/.exec(html)?.[1];
  assert.ok(lang === 'ja' || lang === 'en', `${path}: unexpected html lang ${lang}`);
  stats.pages += 1;

  // The language line: exactly one, before <main>, nothing but home and the two languages.
  const bars = [...html.matchAll(/<nav class="langbar[^"]*"[^>]*>([\s\S]*?)<\/nav>/g)];
  assert.equal(bars.length, 1, `${path}: expected exactly one language line`);
  assert.ok(html.indexOf('class="langbar') < html.indexOf('<main'), `${path}: the language line must come before <main>`);
  const bar = bars[0][1];
  assert.equal([...bar.matchAll(/<a\b/g)].length + [...bar.matchAll(/<span class="home"/g)].length, 2, `${path}: the line holds home and one language link only`);
  assert.ok(/<a class="home"[^>]*href="\/"[^>]*>Daiki Mawatari<\/a>|<span class="home"[^>]*aria-current="page"[^>]*>Daiki Mawatari<\/span>/.test(bar), `${path}: home link text`);

  // The current language is bold, not a link, with aria-current.
  const current = /<b\b[^>]*aria-current="true"[^>]*>([^<]*)<\/b>/.exec(bar)?.[1];
  assert.equal(current, lang === 'ja' ? '日本語' : 'English', `${path}: the current language must match <html lang>`);
  assert.equal([...bar.matchAll(/<b\b/g)].length, 1, `${path}: only the current language is bold`);

  // The other language links to a page that exists.
  const link = /<a\b(?![^>]*class="home")([^>]*)>([^<]*)<\/a>/.exec(bar);
  assert.ok(link, `${path}: missing link to the other language`);
  const href = /href="([^"]+)"/.exec(link[1])[1];
  assert.ok(href.startsWith('/') && exists(href), `${path}: the language link ${href} does not exist`);
  const text = link[2];

  const alternates = alternatesOf(html);
  if (Object.keys(alternates).length > 0) {
    // A real twin: hreflang ja, en and x-default, absolute, reciprocal; the page lists itself too.
    stats.twins += 1;
    assert.deepEqual(Object.keys(alternates).sort(), ['en', 'ja', 'x-default'], `${path}: hreflang set`);
    for (const url of Object.values(alternates)) assert.ok(url.startsWith(`${origin}/`), `${path}: hreflang must be absolute: ${url}`);
    assert.equal(alternates[lang], `${origin}${path}`, `${path}: hreflang for its own language must be itself`);
    assert.equal(alternates['x-default'], alternates.en, `${path}: x-default is the English page`);
    assert.equal(`${origin}${href}`, alternates[lang === 'ja' ? 'en' : 'ja'], `${path}: the language link must be the hreflang twin`);
    const twinPath = href;
    assert.deepEqual(alternatesOf(read(twinPath)), alternates, `${path}: hreflang is not reciprocal with ${twinPath}`);
    assert.equal(text, lang === 'ja' ? 'English' : '日本語', `${path}: twin link text`);
  } else if (lang === 'en' && text === '日本語') {
    // A language-neutral English page: no hreflang, links to its Japanese counterpart.
    stats.neutral += 1;
  } else {
    stats.lists += 1;
    assert.ok(labels.has(text), `${path}: a page without a twin must use a fallback string, got "${text}"`);
  }
}
console.log(`Language line check passed: ${stats.pages} pages carry it; ${stats.twins} twin pages (reciprocal hreflang), ${stats.lists} fall back to a list page, ${stats.neutral} neutral English pages.`);
