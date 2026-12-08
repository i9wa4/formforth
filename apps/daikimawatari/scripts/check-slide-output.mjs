import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const slideSlug = 'ja/2023-12-16-sapporo-vim';
const [slideLang, slideName] = slideSlug.split('/');
const slidePath = `/${slideLang}/slides/${slideName}/`;
const slideUrl = `https://daikimawatari.formforth.com${slidePath}`;
const slideHtml = readFileSync(join('dist', slideLang, 'slides', slideName, 'index.html'), 'utf8');
const listOf = (lang) => readFileSync(join('dist', lang, 'slides', 'index.html'), 'utf8');
const slideIndexHtml = listOf(slideLang);
const rssXml = readFileSync(join('dist', slideLang, 'rss.xml'), 'utf8');

assert.ok(slideHtml.includes('<title>Sapporo.vim 自己紹介 | Daiki Mawatari</title>'));
assert.ok(slideHtml.includes('<meta name="description" content="2023-12-16 Sapporo.vim 自己紹介">'));
assert.ok(slideHtml.includes(`<link rel="canonical" href="${slideUrl}">`));
assert.ok(slideHtml.includes('<link rel="alternate" type="application/rss+xml" title="Daiki Mawatari RSS" href="/ja/rss.xml">'));
assert.ok(slideHtml.includes('<meta property="slidev:version"'));
assert.ok(slideHtml.includes('<div id="app"></div>'));
assert.equal(slideHtml.includes('<article>'), false);
const entryScript = slideHtml.match(/<script[^>]+src="(\/ja\/slides\/2023-12-16-sapporo-vim\/assets\/[^"]+\.js)"/);
assert.ok(entryScript, 'Expected a Slidev entry script under the deck base path');
assert.ok(existsSync(join('dist', entryScript[1].slice(1))), 'Expected emitted Slidev entry script');
assert.ok(slideIndexHtml.includes(`href="${slidePath}"`));
assert.ok(rssXml.includes(`<link>${slideUrl}</link>`));
assert.ok(slideHtml.includes('<meta property="og:image"'), 'Slide pages carry og:image (details: check-slide-og.mjs)');

for (const [slug, lang] of [
  ['ja/2025-06-03-self-introduction-1page', 'ja'],
  ['ja/2025-08-08-midas-ai', 'ja'],
  ['en/2026-02-13-databricks-cfp-demo', 'en'],
  ['ja/2026-06-30-context-design-harness', 'ja'],
  ['ja/2026-09-15-claude-code-databricks', 'ja'],
  ['ja/2026-11-04-entaar-meetup-postman', 'ja'],
]) {
  const [deckLang, deckName] = slug.split('/');
  const path = `/${deckLang}/slides/${deckName}/`;
  const url = `https://daikimawatari.formforth.com${path}`;
  const html = readFileSync(join('dist', deckLang, 'slides', deckName, 'index.html'), 'utf8');
  assert.ok(html.includes(`<html lang="${lang}">`), `Expected ${lang} static HTML for ${slug}`);
  assert.ok(html.includes(`<link rel="canonical" href="${url}">`));
  assert.ok(listOf(deckLang).includes(`href="${path}"`));
  assert.ok(readFileSync(join('dist', deckLang, 'rss.xml'), 'utf8').includes(`<link>${url}</link>`));
}
