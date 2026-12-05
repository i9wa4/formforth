import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const slideSlug = '2023-12-16-sapporo-vim';
const slidePath = `/slides/${slideSlug}/`;
const slideUrl = `https://daikimawatari.formforth.com${slidePath}`;
const slideHtml = readFileSync(join('dist', 'slides', slideSlug, 'index.html'), 'utf8');
const slideIndexHtml = readFileSync(join('dist', 'slides', 'index.html'), 'utf8');
const rssXml = readFileSync(join('dist', 'rss.xml'), 'utf8');

assert.ok(slideHtml.includes('<title>Sapporo.vim 自己紹介 | Daiki Mawatari</title>'));
assert.ok(slideHtml.includes(`<link rel="canonical" href="${slideUrl}"`));
assert.ok(slideHtml.includes('<h1>Sapporo.vim 自己紹介</h1>'));
assert.ok(slideHtml.includes('自己紹介'));
assert.ok(slideIndexHtml.includes(`href="${slidePath}"`));
assert.ok(rssXml.includes(`<link>${slideUrl}</link>`));
assert.equal(slideHtml.includes('og:image'), false);
