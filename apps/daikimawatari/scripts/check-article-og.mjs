import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import * as yaml from 'js-yaml';
import { ogCardVersion } from '../src/lib/og-version.mjs';
import { contentFile, contentNames } from '../src/lib/content-files.mjs';

const origin = 'https://daikimawatari.formforth.com';
const unescape = (value) =>
	value
		.replaceAll('&#34;', '"')
		.replaceAll('&quot;', '"')
		.replaceAll('&#39;', "'")
		.replaceAll('&lt;', '<')
		.replaceAll('&gt;', '>')
		.replaceAll('&amp;', '&');

const meta = (html, attribute, name) => {
	const found = [...html.matchAll(/<meta\s+([^>]*?)\/?>/g)]
		.map((match) => Object.fromEntries(
			[...match[1].matchAll(/([a-z:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, unescape(value)]),
		))
		.filter((attrs) => attrs[attribute] === name);
	assert.equal(found.length, 1, `Expected exactly one ${name} meta tag`);
	return found[0].content;
};

// Ids are <lang>/<name>; the pages sit at dist/<lang>/articles/<name>/ and the cards at dist/og/<lang>/articles/<name>.png.
const walk = (dir, prefix = '') => readdirSync(join(dir, prefix), { withFileTypes: true })
	.flatMap((entry) => entry.isDirectory() ? walk(dir, `${prefix}${entry.name}/`) : [`${prefix}${entry.name}`]);
const slugs = ['ja', 'en'].flatMap((lang) => walk(join('dist', lang, 'articles'))
	.filter((file) => file.endsWith('/index.html')) // the list page (articles/index.html) is not an article
	.map((file) => `${lang}/${file.slice(0, -'/index.html'.length)}`));
assert.ok(slugs.length > 0, 'Expected built article pages');

// The built article pages must equal the number of source articles with `draft: false`,
// counted from the Markdown itself rather than from the build output.
// A page with `listed: false` is built too (listed: false only keeps it out of the lists, tags, feeds and switcher), so it counts here.
const publishedSources = contentNames('articles')
	.filter((name) => yaml.load(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(readFileSync(contentFile('articles', name), 'utf8'))?.[1] ?? '')?.draft === false);
assert.equal(slugs.length, publishedSources.length, 'built article pages must equal draft:false source articles');

// Exactly one PNG per built (non-draft) article page, no more and no fewer.
const pngSlugs = ['ja', 'en'].flatMap((lang) => walk(join('dist', 'og', lang, 'articles'))
	.filter((name) => name.endsWith('.png'))
	.map((name) => `${lang}/${name.slice(0, -'.png'.length)}`));
assert.deepEqual([...pngSlugs].sort(), [...slugs].sort(), 'OG PNG set must equal the built article set');

const version = ogCardVersion();
assert.match(version, /^[0-9a-f]{8}$/, 'og:image cache-busting version');

for (const slug of slugs) {
	const [lang, ...rest] = slug.split('/');
	const name = rest.join('/');
	const html = readFileSync(join('dist', lang, 'articles', name, 'index.html'), 'utf8');
	const title = unescape(/<h1(?:\s[^>]*)?>([\s\S]*?)<\/h1>/.exec(html)?.[1] ?? '');
	const description = meta(html, 'name', 'description');
	assert.equal(meta(html, 'property', 'og:type'), 'article', slug);
	assert.equal(meta(html, 'property', 'og:title'), title, slug);
	assert.equal(meta(html, 'property', 'og:description'), description, slug);
	assert.equal(meta(html, 'property', 'og:url'), `${origin}/${lang}/articles/${name}/`, slug);
	const imageUrl = `${origin}/og/${lang}/articles/${name}.png?v=${version}`;
	assert.equal(meta(html, 'property', 'og:image'), imageUrl, slug);
	assert.equal(meta(html, 'name', 'twitter:image'), imageUrl, slug);
	assert.equal(meta(html, 'property', 'og:site_name'), 'Daiki Mawatari', slug);
	assert.equal(meta(html, 'property', 'og:image:width'), '1200', slug);
	assert.equal(meta(html, 'property', 'og:image:height'), '630', slug);
	assert.equal(meta(html, 'name', 'twitter:card'), 'summary_large_image', slug);
	const png = readFileSync(join('dist', 'og', lang, 'articles', `${name}.png`));
	assert.equal(png.subarray(1, 4).toString(), 'PNG', `${slug} OG image is not a PNG`);
	assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630], `${slug} OG image size`);
	assert.equal(meta(html, 'name', 'twitter:title'), title, slug);
	assert.equal(meta(html, 'name', 'twitter:description'), description, slug);
}

console.log(`Checked article OG metadata for ${slugs.length} pages`);
