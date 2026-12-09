// Build check on `dist`: every HTML page outside the Slidev decks carries the language line as its first
// element, shows its own language as bold text with aria-current, links the other language to a page that
// exists, and declares hreflang only for real twins (reciprocal, absolute, with x-default).
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fallbackStrings, origin } from '../src/lib/lang-pairs.mjs';

const dist = process.argv[2] ?? 'dist';
// Every page folder, except the entry page (/, which has no switch) and the Slidev decks (<lang>/slides/<deck>/), which are outside the language line.
const isDeck = (file) => /^(ja|en)\/slides\/[^/]+\/index\.html$/.test(file);
const pages = readdirSync(dist, { recursive: true }).map(String).filter((f) => f.endsWith('index.html') && f !== 'index.html' && !isDeck(f));
const pathOf = (file) => `/${file.replace(/index\.html$/, '')}`;
const read = (path) => readFileSync(join(dist, path.slice(1), 'index.html'), 'utf8');
const exists = (path) => existsSync(join(dist, path.slice(1), 'index.html'));

const alternatesOf = (html) => Object.fromEntries([...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]));
const labels = new Set(fallbackStrings());
const stats = { pages: 0, twins: 0, lists: 0 };

for (const file of pages) {
  const path = pathOf(file);
  const html = readFileSync(join(dist, file), 'utf8');
  const lang = /<html[^>]*\blang="([^"]+)"/.exec(html)?.[1];
  assert.ok(lang === 'ja' || lang === 'en', `${path}: unexpected html lang ${lang}`);
  stats.pages += 1;

  // The bar: exactly one, before <main>: the name (home), Articles, Slides and Resume, and the language group.
  const bars = [...html.matchAll(/<nav class="langbar[^"]*"[^>]*>([\s\S]*?)<\/nav>/g)];
  assert.equal(bars.length, 1, `${path}: expected exactly one bar`);
  assert.ok(html.indexOf('class="langbar') < html.indexOf('<main'), `${path}: the bar must come before <main>`);
  const bar = bars[0][1];
  assert.ok(new RegExp(`<a class="home"[^>]*href="/${lang}/"[^>]*>Daiki Mawatari</a>|<span class="home"[^>]*aria-current="page"[^>]*>Daiki Mawatari</span>`).test(bar), `${path}: home link goes to /${lang}/`);
  // English labels on both languages, each link to the current language's page.
  const sections = [...bar.matchAll(/<li[^>]*><a href="([^"]+)" lang="en"[^>]*>([^<]*)<\/a><\/li>/g)].map((m) => `${m[2]} ${m[1]}`);
  assert.deepEqual(sections, [`Articles /${lang}/articles/`, `Slides /${lang}/slides/`, `Resume /${lang}/resume/`], `${path}: section links, in the order Articles, Slides, Resume`);

  // The current item of the bar: the name on the language top, Articles, Slides or Resume on its list or index page (aria-current="page") and on every page under it ("true"), nothing on the tag pages.
  const links = bar.slice(0, bar.indexOf('<span class="nb-lang"'));
  const marked = [...links.matchAll(/<(?:a|span)\b[^>]*\baria-current="([^"]*)"[^>]*>([^<]*)</g)].map((m) => `${m[2]}=${m[1]}`);
  const expectedMark = path === `/${lang}/` ? ['Daiki Mawatari=page'] : ['Articles', 'Slides', 'Resume'].filter((label) => path.startsWith(`/${lang}/${label.toLowerCase()}/`)).map((label) => `${label}=${path === `/${lang}/${label.toLowerCase()}/` ? 'page' : 'true'}`);
  assert.deepEqual(marked, expectedMark, `${path}: the bar marks its current item (aria-current="page" on the list itself, "true" under it), and none on the tag pages`);

  // The language group: visible "ja / en", the current language bold with aria-current, the hidden text carries the name.
  const start = bar.indexOf('<span class="nb-lang" role="group" aria-label="Language"');
  assert.ok(start >= 0, `${path}: the language group is missing`);
  const lang_ = bar.slice(start);
  const visible = (fragment) => fragment.replace(/<span class="sr"[\s\S]*?<\/span>\)<\/span>/g, '').replace(/<[^>]+>/g, '').trim();
  assert.equal([...lang_.matchAll(/<b\b/g)].length, 1, `${path}: only the current language is bold`);
  const current = /<b\b[^>]*aria-current="true"[^>]*>([\s\S]*?)<\/b>/.exec(lang_)?.[1];
  assert.ok(current, `${path}: the current language needs aria-current`);
  assert.equal(visible(current), lang, `${path}: the current language must match <html lang>`);
  assert.ok(current.includes(lang === 'ja' ? '日本語' : 'English'), `${path}: the hidden name of the current language`);

  // The other language links to a page that exists.
  const link = /<a\b([^>]*)>([\s\S]*?)<\/a>/.exec(lang_);
  assert.ok(link, `${path}: missing link to the other language`);
  const href = /href="([^"]+)"/.exec(link[1])[1];
  assert.ok(href.startsWith('/') && exists(href), `${path}: the language link ${href} does not exist`);
  assert.equal(visible(link[2]), lang === 'ja' ? 'en' : 'ja', `${path}: visible text of the other language`);
  const text = link[2].replace(/<[^>]+>/g, '').replace(/^[a-z]{2}\s*\(/, '').replace(/\)$/, '');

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
    assert.equal(text, lang === 'ja' ? 'English' : '日本語', `${path}: twin link hidden name`);
  } else {
    stats.lists += 1;
    assert.ok(labels.has(text), `${path}: a page without a twin must use a fallback string, got "${text}"`);
  }
}
console.log(`Language line check passed: ${stats.pages} pages carry it; ${stats.twins} twin pages (reciprocal hreflang), ${stats.lists} fall back to a list page.`);
