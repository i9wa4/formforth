import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { assertTitleCovered, readBackgroundDataUri } from '../src/lib/og-guards.mjs';

const root = mkdtempSync(join(tmpdir(), 'og-guards-'));
const publicDir = join(root, 'public');
const outside = join(root, 'outside');
mkdirSync(join(publicDir, 'img'), { recursive: true });
mkdirSync(outside);
writeFileSync(join(publicDir, 'img', 'ok.png'), 'png');
writeFileSync(join(publicDir, 'img', 'upper.PNG'), 'png');
writeFileSync(join(outside, 'secret.png'), 'secret');
symlinkSync(join(outside, 'secret.png'), join(publicDir, 'img', 'link.png'));
symlinkSync(outside, join(publicDir, 'linkdir'));
test.after(() => rmSync(root, { recursive: true, force: true }));

test('title with an uncovered character names the article, title and code point', () => {
	const coverage = new Set('abc ');
	assert.doesNotThrow(() => assertTitleCovered('ok-article', 'abc cba', coverage));
	assert.throws(
		() => assertTitleCovered('my-article', 'abc ≒', coverage),
		(error) => error.message.includes('"my-article"') && error.message.includes('"abc ≒"') && error.message.includes('"≒" (U+2252)'),
	);
});

test('a readable image returns a data URI, extension case does not matter', () => {
	assert.match(readBackgroundDataUri('a', '/img/ok.png', publicDir), /^data:image\/png;base64,/);
	assert.match(readBackgroundDataUri('a', '/img/upper.PNG', publicDir), /^data:image\/png;base64,/);
});

test('a missing image names the article and prints the error code, not the system message or absolute path', () => {
	assert.throws(
		() => readBackgroundDataUri('my-article', '/img/missing.png', publicDir),
		(error) => error.message.includes('"my-article"') && error.message.includes('public/img/missing.png') && error.message.includes('(ENOENT)')
			&& !error.message.includes(root) && !error.message.includes('no such file'),
	);
});

test('a missing public/ directory reports the error code through the same error path, not a raw throw', () => {
	assert.throws(
		() => readBackgroundDataUri('my-article', '/img/ok.png', join(root, 'no-such-public')),
		(error) => error.message.includes('"my-article"') && error.message.includes('public/img/ok.png') && error.message.includes('(ENOENT)')
			&& !error.message.includes(root),
	);
});

test('an unsupported extension is rejected', () => {
	assert.throws(() => readBackgroundDataUri('a', '/img/ok.gif', publicDir), /unsupported background image type/);
});

test('a path that leaves public/ lexically is rejected', () => {
	assert.throws(() => readBackgroundDataUri('a', '/../outside/secret.png', publicDir), /leaves public\//);
	assert.throws(() => readBackgroundDataUri('a', '/img/../../outside/secret.png', publicDir), /leaves public\//);
});

test('a symlink inside public/ that points to a sibling directory sharing the "public" prefix is rejected', () => {
	mkdirSync(join(root, 'public-evil'));
	writeFileSync(join(root, 'public-evil', 'x.png'), 'evil');
	symlinkSync(join(root, 'public-evil', 'x.png'), join(publicDir, 'img', 'evil.png'));
	assert.throws(() => readBackgroundDataUri('a', '/img/evil.png', publicDir), /resolves outside public\//);
});

test('a symlink inside public/ that points to another file inside public/ is accepted', () => {
	symlinkSync(join(publicDir, 'img', 'ok.png'), join(publicDir, 'img', 'inside.png'));
	assert.match(readBackgroundDataUri('a', '/img/inside.png', publicDir), /^data:image\/png;base64,/);
});

test('a symlink inside public/ that points outside is rejected', () => {
	assert.throws(() => readBackgroundDataUri('a', '/img/link.png', publicDir), /resolves outside public\//);
	assert.throws(() => readBackgroundDataUri('a', '/linkdir/secret.png', publicDir), /resolves outside public\//);
});
