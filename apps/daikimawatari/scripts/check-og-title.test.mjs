import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import test from 'node:test';
import { Resvg } from '@resvg/resvg-js';
import * as yaml from 'js-yaml';
import { buildOgSvg } from '../src/lib/og-card.ts';
import { baseSize, estimateLines, fitTitle, isWide, MAX_LINES } from '../src/lib/og-title.mjs';
import { contentFile, contentNames } from '../src/lib/content-files.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const titles = ['articles', 'slides'].flatMap((kind) => contentNames(kind, join(root, 'src/content'))
	.map((name) => yaml.load(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(contentFile(kind, name, join(root, 'src/content')), 'utf8'))[1]).title));

test('East Asian width: kanji, kana and full-width Latin are wide; ASCII and half-width kana are not', () => {
	for (const char of 'あア漢Ａ') assert.equal(isWide(char.codePointAt(0)), true, char);
	for (const char of 'a1 ﾒ') assert.equal(isWide(char.codePointAt(0)), false, char);
});

test('every real title keeps exactly the size and text it had before (so existing cards do not change)', () => {
	assert.ok(titles.length > 50);
	for (const title of titles) assert.deepEqual(fitTitle(title), { text: title, size: baseSize(title) }, title);
});

test('the worst case of each old size step still fits in four lines, so those titles are unchanged too', () => {
	for (const length of [36, 60, 63]) {
		const title = '漢'.repeat(length);
		assert.deepEqual(fitTitle(title), { text: title, size: baseSize(title) }, `${length} full-width characters`);
	}
});

test('a 120-character Japanese title steps down to a smaller size instead of overflowing', () => {
	const title = '長'.repeat(120);
	const fitted = fitTitle(title);
	assert.equal(fitted.text, title);
	assert.ok(fitted.size < baseSize(title));
	assert.ok(estimateLines(fitted.text, fitted.size) <= MAX_LINES);
});

test('a 90-character Latin title fits in four lines', () => {
	const title = 'Word '.repeat(18).trim();
	assert.ok(estimateLines(fitTitle(title).text, fitTitle(title).size) <= MAX_LINES);
});

test('a 400-character title is cut with an ellipsis and still fits in four lines', () => {
	const fitted = fitTitle('長'.repeat(400));
	assert.ok(fitted.text.endsWith('…'));
	assert.ok(fitted.text.length < 400);
	assert.ok(estimateLines(fitted.text, fitted.size) <= MAX_LINES);
});

// Renders the card and looks at the pixels: title lines are the runs of dark rows above the site-name band.
async function ink(title) {
	const svg = await buildOgSvg('test/long-title', title);
	const image = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render();
	const pixels = image.pixels;
	const rows = [];
	for (let y = 0; y < image.height; y += 1) {
		let found = false;
		for (let x = 40; x < 1160 && !found; x += 1) if (pixels[(y * image.width + x) * 4] < 150) found = true;
		rows.push(found);
	}
	return rows;
}
const runs = (rows, from, to) => rows.slice(from, to).reduce((count, row, index, list) => count + (row && !list[index - 1] ? 1 : 0), 0);

test('long titles render in at most four lines and stay clear of the site name', async () => {
	const nameRows = (await ink('短い')).map((row, y) => (row && y >= 440 ? y : -1)).filter((y) => y >= 0);
	const nameTop = Math.min(...nameRows);
	assert.ok(nameTop > 440 && nameTop < 600, `site name found at row ${nameTop}`);
	for (const title of ['長'.repeat(120), '長'.repeat(400), 'Word '.repeat(18).trim(), 'x'.repeat(200)]) {
		const rows = await ink(title);
		assert.ok(runs(rows, 0, 440) <= MAX_LINES, `${title.slice(0, 12)}...: ${runs(rows, 0, 440)} lines`);
		assert.equal(rows.slice(440, nameTop - 10).some(Boolean), false, `${title.slice(0, 12)}... reaches the site name`);
	}
});
