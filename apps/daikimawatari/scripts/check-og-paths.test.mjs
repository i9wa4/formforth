import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import test from 'node:test';
import { assertOgId, ogPngPath } from '../src/lib/og-paths.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));

test('flat and nested content ids map to the PNG path the route writes', () => {
	assert.equal(ogPngPath('articles', 'ja/2024-01-01-init'), '/og/articles/ja/2024-01-01-init.png');
	assert.equal(ogPngPath('articles', 'flat'), '/og/articles/flat.png');
});

test('ids that could leave the OG folder or name no file are refused', () => {
	for (const id of ['', '/abs', 'a//b', 'a/../b', '..', './a', 'a\\b', 'trailing/', undefined, '%2e%2e', 'a/%2e%2e/b', 'a%2fb', 'a?b', 'a#b', 'a\nb', 'a\u0000b', 'a\u007fb']) assert.throws(() => assertOgId(id), /Invalid content id/, JSON.stringify(id));
	assert.throws(() => ogPngPath('unknown', 'x'), /Unknown OG image kind/);
});

test('a percent-encoded dot segment is refused because new URL() would turn it into .., and real ids survive URL parsing unchanged', () => {
	for (const id of ['ja/2024-01-01-init', 'flat']) assert.equal(new URL(ogPngPath('articles', id), 'https://example.com').pathname, ogPngPath('articles', id));
	assert.equal(new URL('/og/articles/%2e%2e/x.png', 'https://example.com').pathname, '/og/x.png', 'the premise: URL parsing resolves %2e%2e');
	assert.throws(() => ogPngPath('articles', '%2e%2e/x'), /Invalid content id/);
});

test('the page route and the PNG route both take a rest parameter, so nested ids cannot lose their PNG', () => {
	assert.ok(existsSync(join(root, 'src/pages/articles/[...slug].astro')));
	assert.ok(existsSync(join(root, 'src/pages/og/articles/[...slug].png.ts')));
	assert.equal(existsSync(join(root, 'src/pages/og/articles/[slug].png.ts')), false, 'a single-segment PNG route would drop nested ids');
});

test('slide cards use the same rest-parameter route and the same id mapping', () => {
	assert.equal(ogPngPath('slides', 'ja/2025-05-22-midas-cursor-tips'), '/og/slides/ja/2025-05-22-midas-cursor-tips.png');
	assert.ok(existsSync(join(root, 'src/pages/og/slides/[...slug].png.ts')));
	assert.equal(existsSync(join(root, 'src/pages/og/slides/[slug].png.ts')), false);
	const ids = readdirSync(join(root, 'src/content/slides'), { recursive: true }).map(String).filter((name) => name.endsWith('.md')).map((name) => name.slice(0, -3));
	assert.ok(ids.length > 0 && ids.every((id) => id.includes('/') && ogPngPath('slides', id).endsWith('.png')));
});

test('every real article id passes the id check, and most are nested', () => {
	const ids = readdirSync(join(root, 'src/content/articles'), { recursive: true }).map(String).filter((name) => name.endsWith('.md')).map((name) => name.slice(0, -3));
	assert.ok(ids.length > 0);
	for (const id of ids) assert.ok(ogPngPath('articles', id).endsWith('.png'), id);
	assert.ok(ids.every((id) => id.includes('/')), 'article ids are <lang>/<name>');
});
