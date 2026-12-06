import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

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

const slugs = readdirSync(join('dist', 'articles'), { withFileTypes: true })
	.filter((entry) => entry.isDirectory() && existsSync(join('dist', 'articles', entry.name, 'index.html')))
	.map((entry) => entry.name);
assert.ok(slugs.length > 0, 'Expected built article pages');

for (const slug of slugs) {
	const html = readFileSync(join('dist', 'articles', slug, 'index.html'), 'utf8');
	const title = unescape(/<h1(?:\s[^>]*)?>([\s\S]*?)<\/h1>/.exec(html)?.[1] ?? '');
	const description = meta(html, 'name', 'description');
	assert.equal(meta(html, 'property', 'og:type'), 'article', slug);
	assert.equal(meta(html, 'property', 'og:title'), title, slug);
	assert.equal(meta(html, 'property', 'og:description'), description, slug);
	assert.equal(meta(html, 'property', 'og:url'), `${origin}/articles/${slug}/`, slug);
	assert.equal(meta(html, 'name', 'twitter:title'), title, slug);
	assert.equal(meta(html, 'name', 'twitter:description'), description, slug);
}

console.log(`Checked article OG metadata for ${slugs.length} pages`);
