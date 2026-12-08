import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

// Build check: every link from a built page to /<lang>/articles/<name>/ or /<lang>/slides/<name>/ must reach a page that
// exists in dist. A page exists there only when its source is published (draft: false), so a link to a draft, a
// misspelt name or an article that has not been added yet fails here instead of answering 404 after the merge.
// Only root-relative links of exactly that shape are checked (not tag pages, feeds, assets or other sites).

const TARGET = /^\/(ja|en)\/(articles|slides)\/([^/?#]+)\/?(?:[?#].*)?$/;
const HREF = /\bhref="([^"]*)"/g;

// The page a link points at, as a path inside dist, or null when the link is not of the checked shape.
export const targetOf = (href) => {
	const match = TARGET.exec(href);
	return match ? `${match[1]}/${match[2]}/${decodeURIComponent(match[3])}/index.html` : null;
};

// Self-test: the shape must be recognised, and other links must be left alone.
assert.equal(targetOf('/ja/articles/a-b/'), 'ja/articles/a-b/index.html', 'self-test: an article link must be checked');
assert.equal(targetOf('/en/slides/deck/#/3'), 'en/slides/deck/index.html', 'self-test: a slide link with a fragment must be checked');
assert.equal(targetOf('/ja/articles/a-b'), 'ja/articles/a-b/index.html', 'self-test: a link without the trailing slash must be checked');
assert.equal(targetOf('/ja/articles/'), null, 'self-test: a list link is not an article link');
assert.equal(targetOf('/ja/tags/ai/'), null, 'self-test: a tag link is not checked');
assert.equal(targetOf('https://example.com/ja/articles/a/'), null, 'self-test: another site is not checked');
assert.equal(targetOf('/ja/slides/deck/assets/x.js'), null, 'self-test: a file inside a deck is not a deck link');

const pagesUnder = (dir, prefix = '') => readdirSync(join(dir, prefix), { withFileTypes: true }).flatMap((entry) => {
	if (entry.isDirectory()) return entry.name === '_astro' ? [] : pagesUnder(dir, `${prefix}${entry.name}/`);
	return entry.name.endsWith('.html') ? [`${prefix}${entry.name}`] : [];
});

// Every broken link in dist, as "page: link".
export const brokenLinks = (dist) => pagesUnder(dist).flatMap((page) => {
	const html = readFileSync(join(dist, page), 'utf8');
	return [...html.matchAll(HREF)]
		.map((match) => match[1].replaceAll('&amp;', '&'))
		.filter((href) => { const target = targetOf(href); return target !== null && !existsSync(join(dist, target)); })
		.map((href) => `${page}: ${href}`);
});

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	assert.ok(existsSync('dist'), 'dist is missing: run the build first');
	const broken = [...new Set(brokenLinks('dist'))].sort();
	assert.deepEqual(broken, [], `Links to articles or slides that are not in the build (a draft, a typo or not added yet):\n${broken.join('\n')}`);
	console.log(`Internal link check passed: every link to an article or slide in ${pagesUnder('dist').length} built pages reaches a page.`);
}
