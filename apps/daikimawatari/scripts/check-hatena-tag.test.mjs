import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { addHatenaTag, hatenaTag } from './add-hatena-tag.mjs';

const scripts = fileURLToPath(new URL('.', import.meta.url));
const page = (head = '') => `<!doctype html><html><head><meta charset="utf-8">${head}<title>t</title></head><body></body></html>`;
const run = (script, dir) => spawnSync(process.execPath, [join(scripts, script), dir], { encoding: 'utf8' });
const fixture = (files) => {
	const dir = mkdtempSync(join(tmpdir(), 'daiki-hatena-'));
	for (const [name, html] of Object.entries(files)) {
		mkdirSync(join(dir, name, '..'), { recursive: true });
		writeFileSync(join(dir, name), html);
	}
	return dir;
};

test('the check passes when every page has exactly one tag, in nested pages too', () => {
	const dir = fixture({ 'index.html': page(hatenaTag), 'slides/ja/a/index.html': page('<meta name="Hatena::Bookmark" content="nocomment" />') });
	const result = run('check-hatena-tag.mjs', dir);
	rmSync(dir, { recursive: true });
	assert.equal(result.status, 0, result.stderr);
	assert.match(result.stdout, /on 2 HTML files/);
});

test('plant: a page without the tag fails the check', () => {
	const dir = fixture({ 'index.html': page(hatenaTag), 'slides/ja/a/index.html': page() });
	const result = run('check-hatena-tag.mjs', dir);
	rmSync(dir, { recursive: true });
	assert.equal(result.status, 1);
	assert.match(result.stderr, /slides\/ja\/a\/index\.html: expected exactly one .* found 0/);
});

test('plant: a duplicate tag fails the check', () => {
	const dir = fixture({ 'index.html': page(hatenaTag + hatenaTag) });
	const result = run('check-hatena-tag.mjs', dir);
	rmSync(dir, { recursive: true });
	assert.equal(result.status, 1);
	assert.match(result.stderr, /found 2/);
});

test('plant: a tag with another content, and an empty dist, fail the check', () => {
	const wrong = fixture({ 'index.html': page('<meta name="Hatena::Bookmark" content="comment">') });
	const empty = fixture({});
	const results = [run('check-hatena-tag.mjs', wrong), run('check-hatena-tag.mjs', empty)];
	rmSync(wrong, { recursive: true });
	rmSync(empty, { recursive: true });
	assert.equal(results[0].status, 1);
	assert.match(results[0].stderr, /content="nocomment"/);
	assert.equal(results[1].status, 1);
	assert.match(results[1].stderr, /No HTML files/);
});

test('the post-build step adds the tag once, and running it again changes nothing', () => {
	const dir = fixture({ 'index.html': page(), 'slides/ja/a/index.html': page(hatenaTag) });
	const first = run('add-hatena-tag.mjs', dir);
	const once = readFileSync(join(dir, 'index.html'), 'utf8');
	const second = run('add-hatena-tag.mjs', dir);
	const twice = readFileSync(join(dir, 'index.html'), 'utf8');
	const checked = run('check-hatena-tag.mjs', dir);
	rmSync(dir, { recursive: true });
	assert.equal(first.status, 0, first.stderr);
	assert.match(first.stdout, /Added the Hatena Bookmark tag to 1 of 2 HTML files/);
	assert.equal(once, twice);
	assert.match(second.stdout, /to 0 of 2/);
	assert.equal(checked.status, 0, checked.stderr);
	assert.ok(once.indexOf(hatenaTag) < once.indexOf('</head>'));
});

test('a page without </head> cannot get the tag and makes the step fail', () => {
	assert.throws(() => addHatenaTag('<p>fragment</p>', 'x.html'), /Missing <\/head>/);
	const dir = fixture({ 'broken.html': '<p>fragment</p>' });
	const result = run('add-hatena-tag.mjs', dir);
	rmSync(dir, { recursive: true });
	assert.notEqual(result.status, 0);
});
