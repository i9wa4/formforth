import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import test from 'node:test';
import { assertOgId, ogPathForPage, ogPngPath } from '../src/lib/og-paths.mjs';
import { contentNames } from '../src/lib/content-files.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));

test('content ids map to the PNG path the route writes: the page URL with /og in front', () => {
	assert.equal(ogPngPath('articles', 'ja/2024-01-01-init'), '/og/ja/articles/2024-01-01-init.png');
	assert.equal(ogPngPath('articles', 'en/a-nested/name'), '/og/en/articles/a-nested/name.png');
	assert.throws(() => ogPngPath('articles', 'flat'), /<lang>\/<name>/);
});

test('ids that could leave the OG folder or name no file are refused', () => {
	for (const id of ['', '/abs', 'a//b', 'a/../b', '..', './a', 'a\\b', 'trailing/', undefined, '%2e%2e', 'a/%2e%2e/b', 'a%2fb', 'a?b', 'a#b', 'a\nb', 'a\u0000b', 'a\u007fb']) assert.throws(() => assertOgId(id), /Invalid content id/, JSON.stringify(id));
	assert.throws(() => ogPngPath('unknown', 'x'), /Unknown OG image kind/);
});

test('a percent-encoded dot segment is refused because new URL() would turn it into .., and real ids survive URL parsing unchanged', () => {
	for (const id of ['ja/2024-01-01-init', 'en/x']) assert.equal(new URL(ogPngPath('articles', id), 'https://example.com').pathname, ogPngPath('articles', id));
	assert.equal(new URL('/og/ja/articles/%2e%2e/x.png', 'https://example.com').pathname, '/og/ja/x.png', 'the premise: URL parsing resolves %2e%2e');
	assert.throws(() => ogPngPath('articles', '%2e%2e/x'), /Invalid content id/);
});

test('the page route and the PNG route both take a rest parameter, so nested ids cannot lose their PNG', () => {
	assert.ok(existsSync(join(root, 'src/pages/[lang]/articles/[...slug].astro')));
	assert.ok(existsSync(join(root, 'src/pages/og/[...slug].png.ts')), 'one card route for every page');
	assert.equal(existsSync(join(root, 'src/pages/og/[slug].png.ts')), false, 'a single-segment PNG route would drop nested ids');
});

test('slide cards use the same rest-parameter route and the same id mapping', () => {
	assert.equal(ogPngPath('slides', 'ja/2025-05-22-midas-cursor-tips'), '/og/ja/slides/2025-05-22-midas-cursor-tips.png');
	const ids = contentNames('slides', join(root, 'src/content')).map((name) => name.slice(0, -3));
	assert.ok(ids.length > 0 && ids.every((id) => id.includes('/') && ogPngPath('slides', id).endsWith('.png')));
});

test('every real article id passes the id check, and most are nested', () => {
	const ids = contentNames('articles', join(root, 'src/content')).map((name) => name.slice(0, -3));
	assert.ok(ids.length > 0);
	for (const id of ids) assert.ok(ogPngPath('articles', id).endsWith('.png'), id);
	assert.ok(ids.every((id) => id.includes('/')), 'article ids are <lang>/<name>');
});

test('every page maps to a card path that mirrors its URL', () => {
	assert.equal(ogPathForPage('/'), '/og/index.png');
	assert.equal(ogPathForPage('/ja/'), '/og/ja.png');
	assert.equal(ogPathForPage('/ja/articles/'), '/og/ja/articles.png');
	assert.equal(ogPathForPage('/ja/articles/2024-01-01-init/'), '/og/ja/articles/2024-01-01-init.png');
	assert.equal(ogPathForPage('/ja/resume/05-genda/'), '/og/ja/resume/05-genda.png');
	assert.equal(ogPathForPage('/en/slides/x/'), ogPngPath('slides', 'en/x'));
	assert.throws(() => ogPathForPage('/ja/../x/'), /Invalid content id/);
});
