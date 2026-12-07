import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import yaml from 'js-yaml';
import { ogCardVersion } from '../src/lib/og-version.mjs';

const origin = 'https://daikimawatari.formforth.com';
const unescape = (value) => value.replaceAll('&#34;', '"').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
const meta = (html, attribute, name) => {
	const found = [...html.matchAll(/<meta\s+([^>]*?)\/?>/g)]
		.map((match) => Object.fromEntries([...match[1].matchAll(/([a-z:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, unescape(value)])))
		.filter((attrs) => attrs[attribute] === name);
	assert.equal(found.length, 1, `Expected exactly one ${name} meta tag`);
	return found[0].content;
};
const walk = (dir, prefix = '') => readdirSync(join(dir, prefix), { withFileTypes: true })
	.flatMap((entry) => entry.isDirectory() ? walk(dir, `${prefix}${entry.name}/`) : [`${prefix}${entry.name}`]);

// Published decks come from the Markdown itself (draft: false), like the build does; ids are <lang>/<name>.
const published = new Map(readdirSync(join('src', 'content', 'slides'), { recursive: true })
	.map(String).filter((name) => name.endsWith('.md'))
	.map((name) => [name.slice(0, -3), yaml.load(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(readFileSync(join('src', 'content', 'slides', name), 'utf8'))[1])])
	.filter(([, data]) => data.draft === false));
assert.ok(published.size > 0, 'Expected published slide decks');

const builtIds = walk(join('dist', 'slides')).filter((file) => file.endsWith('/index.html')).map((file) => file.slice(0, -'/index.html'.length)).filter((id) => id.includes('/'));
assert.deepEqual([...builtIds].sort(), [...published.keys()].sort(), 'built decks must equal draft:false source decks');
const pngIds = walk(join('dist', 'og', 'slides')).filter((name) => name.endsWith('.png')).map((name) => name.slice(0, -'.png'.length));
assert.deepEqual([...pngIds].sort(), [...published.keys()].sort(), 'OG PNG set must equal the built deck set (drafts have no card)');

const version = ogCardVersion();
for (const [id, data] of published) {
	const html = readFileSync(join('dist', 'slides', id, 'index.html'), 'utf8');
	const imageUrl = `${origin}/og/slides/${id}.png?v=${version}`;
	assert.equal(meta(html, 'property', 'og:type'), 'article', id);
	assert.equal(meta(html, 'property', 'og:title'), data.title, id);
	assert.equal(meta(html, 'property', 'og:description'), data.description, id);
	assert.equal(meta(html, 'property', 'og:url'), `${origin}/slides/${id}/`, id);
	assert.equal(meta(html, 'property', 'og:site_name'), 'Daiki Mawatari', id);
	assert.equal(meta(html, 'property', 'og:image'), imageUrl, id);
	assert.equal(meta(html, 'name', 'twitter:image'), imageUrl, id);
	assert.equal(meta(html, 'property', 'og:image:width'), '1200', id);
	assert.equal(meta(html, 'property', 'og:image:height'), '630', id);
	assert.equal(meta(html, 'name', 'twitter:card'), 'summary_large_image', id);
	assert.equal(meta(html, 'name', 'twitter:title'), data.title, id);
	assert.equal(meta(html, 'name', 'twitter:description'), data.description, id);
	const png = readFileSync(join('dist', 'og', 'slides', `${id}.png`));
	assert.equal(png.subarray(1, 4).toString(), 'PNG', `${id} OG image is not a PNG`);
	assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630], `${id} OG image size`);
}
console.log(`Checked slide OG metadata and cards for ${published.size} decks`);
