import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { missingChars, woffCodePoints } from '../src/lib/font-cmap.mjs';

const dir = new URL('../src/assets/fonts/', import.meta.url);
const points = woffCodePoints(readFileSync(new URL('NotoSansJP-Bold-subset.woff', dir)));

test('the cmap reader sees ASCII, kana and kanji but not the known gap U+2252', () => {
	for (const char of 'Aa0 あア漢') assert.ok(points.has(char.codePointAt(0)), `U+${char.codePointAt(0).toString(16)} is in the font`);
	assert.equal(points.has(0x2252), false);
	assert.equal(points.has(0), false, 'glyph 0 (.notdef) must not count');
});

test('every character of the committed coverage list is in the font', () => {
	assert.deepEqual(missingChars(readFileSync(new URL('NotoSansJP-Bold-subset.chars.txt', dir), 'utf8'), points), []);
});

test('a coverage list that drifted from the font is reported with its code points', () => {
	assert.deepEqual(missingChars('A\u2252\u{1F600}\n', points), [0x2252, 0x1f600]);
});

test('a file that is not a WOFF is refused', () => {
	assert.throws(() => woffCodePoints(Buffer.from('not a font, not a font, not a font, not a font!')), /Not a WOFF/);
});
