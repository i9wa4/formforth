// Build check: every page except the tag pages carries one card. Each built page (the decks included) names an og:image at /og/<its URL path>.png?v=<card version>,
// the PNG exists and is 1200 x 630, twitter:image is the same address, and no card is left over that no page names.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ogCardVersion } from '../src/lib/og-version.mjs';
import { ogPathForPage } from '../src/lib/og-paths.mjs';
import { site } from '../src/lib/site.mjs';

const dist = 'dist';
const walk = (dir, prefix = '') => readdirSync(join(dir, prefix), { withFileTypes: true }).flatMap((entry) => entry.isDirectory() ? walk(dir, `${prefix}${entry.name}/`) : [`${prefix}${entry.name}`]);
const content = (html, attribute, name) => new RegExp(`<meta\\b(?=[^>]*\\b${attribute}="${name}")[^>]*\\bcontent="([^"]*)"`).exec(html)?.[1];
const version = ogCardVersion();
const pages = walk(dist).filter((file) => file.endsWith('index.html')).map((file) => ({ file, path: `/${file.slice(0, -'index.html'.length)}` }));
// The slide decks' own files (assets, 404) are not pages; only folders with an index.html are.
const named = new Set();
for (const { file, path } of pages) {
	const html = readFileSync(join(dist, file), 'utf8');
	// The tag pages have no card (a plain link preview); every other page has its own.
	if (/^\/(ja|en)\/tags\//.test(path)) {
		assert.equal(content(html, 'property', 'og:image'), undefined, `${path}: a tag page has no card`);
		assert.equal(content(html, 'name', 'twitter:card'), 'summary', `${path}: a tag page has the small card type`);
		continue;
	}
	const expected = `${site.origin}${ogPathForPage(path)}?v=${version}`;
	assert.equal(content(html, 'property', 'og:image'), expected, `${path}: og:image`);
	assert.equal(content(html, 'name', 'twitter:image'), expected, `${path}: twitter:image`);
	assert.equal(content(html, 'name', 'twitter:card'), 'summary_large_image', `${path}: twitter:card`);
	const png = join(dist, ogPathForPage(path).slice(1));
	assert.ok(existsSync(png), `${path}: the card ${ogPathForPage(path)} is missing`);
	const bytes = readFileSync(png);
	assert.equal(bytes.subarray(1, 4).toString(), 'PNG', `${path}: card is not a PNG`);
	assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [1200, 630], `${path}: card size`);
	named.add(ogPathForPage(path));
}
const cards = walk(join(dist, 'og')).map((file) => `/og/${file}`);
assert.deepEqual(cards.filter((card) => !named.has(card)), [], 'Cards that no page names');
console.log(`Card check passed: ${named.size} pages each name their own 1200 x 630 card (?v=${version}), and no card is unused.`);
