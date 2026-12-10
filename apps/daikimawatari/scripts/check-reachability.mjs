// Build check: a reader can reach every page by clicking from the entry page (the resume company pages through the resume index).
// This is what puts a tag page that only decks use (genda, pivot) one click from a list row.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = 'dist';
const walk = (dir, prefix = '') => readdirSync(join(dir, prefix), { withFileTypes: true }).flatMap((entry) => entry.isDirectory() ? walk(dir, `${prefix}${entry.name}/`) : [`${prefix}${entry.name}`]);
const pages = new Set(walk(dist).filter((file) => file.endsWith('index.html')).map((file) => `/${file.slice(0, -'index.html'.length)}`));
// A page with `listed: false` is built at its URL but linked from nowhere, so it need not be reachable. It says so itself with noindex;
// the resume company pages carry noindex too, but they are reached through the resume index and stay checked.
const isUnlisted = (page) => !page.startsWith('/ja/resume/') && !page.startsWith('/en/resume/') && /<meta name="robots" content="noindex"/.test(readFileSync(join(dist, page.slice(1), 'index.html'), 'utf8'));
const hrefsOf = (html) => [...html.matchAll(/<a\b[^>]*\bhref="(\/[^"#?]*)"/g)].map((match) => match[1]);

export const reachable = (readHtml, start = '/') => {
	const seen = new Set([start]);
	const queue = [start];
	while (queue.length > 0) {
		const path = queue.shift();
		for (const href of hrefsOf(readHtml(path))) {
			const target = href.endsWith('/') ? href : `${href}/`;
			if (!seen.has(target) && pages.has(target)) { seen.add(target); queue.push(target); }
		}
	}
	return seen;
};

if (process.argv[1]?.endsWith('check-reachability.mjs')) {
	const seen = reachable((path) => readFileSync(join(dist, path.slice(1), 'index.html'), 'utf8'));
	const unreachable = [...pages].filter((page) => !seen.has(page) && !isUnlisted(page)).sort();
	assert.deepEqual(unreachable, [], 'Pages that no link from / reaches');
	for (const page of ['/ja/tags/genda/', '/en/tags/genda/', '/ja/tags/pivot/']) assert.ok(seen.has(page), `${page} must be reachable by clicking from /`);
	console.log(`Reachability check passed: all ${pages.size} pages are reachable by clicking from /, including the deck-only tag pages (/ja/tags/genda/, /en/tags/genda/, /ja/tags/pivot/).`);
}
