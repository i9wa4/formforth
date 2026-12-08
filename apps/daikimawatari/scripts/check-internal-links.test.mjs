import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { brokenLinks, targetOf } from './check-internal-links.mjs';

const page = (links) => `<!doctype html><html><body>${links.map((href) => `<a href="${href}">x</a>`).join('')}</body></html>`;
const build = (files) => {
	const dist = mkdtempSync(join(tmpdir(), 'internal-links-'));
	for (const [path, links] of Object.entries(files)) {
		mkdirSync(dirname(join(dist, path)), { recursive: true });
		writeFileSync(join(dist, path), page(links));
	}
	return dist;
};

test('the checked link shape and its target page', () => {
	assert.equal(targetOf('/ja/articles/2025-12-19-x/'), 'ja/articles/2025-12-19-x/index.html');
	assert.equal(targetOf('/en/slides/deck/'), 'en/slides/deck/index.html');
	assert.equal(targetOf('/ja/tags/ai/'), null);
	assert.equal(targetOf('https://zenn.dev/ja/articles/x/'), null);
});

test('a link to an article that is in the build passes, one that is not fails', () => {
	const dist = build({
		'ja/articles/a/index.html': ['/ja/articles/b/', '/ja/articles/missing/', '/ja/slides/deck/#/2', '/ja/tags/ai/', 'https://example.com/ja/articles/x/'],
		'ja/articles/b/index.html': ['/ja/articles/a/'],
		'ja/slides/deck/index.html': [],
	});
	try {
		assert.deepEqual(brokenLinks(dist), ['ja/articles/a/index.html: /ja/articles/missing/']);
	} finally {
		rmSync(dist, { recursive: true, force: true });
	}
});

test('a build without broken links reports none, and the asset folder is not scanned', () => {
	const dist = build({
		'ja/articles/a/index.html': ['/ja/articles/b/'],
		'ja/articles/b/index.html': ['/en/articles/a/'],
		'en/articles/a/index.html': [],
		'_astro/leftover.html': ['/ja/articles/nowhere/'],
	});
	try {
		assert.deepEqual(brokenLinks(dist), []);
	} finally {
		rmSync(dist, { recursive: true, force: true });
	}
});
