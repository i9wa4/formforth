import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// The one place this site adds <meta name="Hatena::Bookmark" content="nocomment"> (hides the Hatena Bookmark comments).
// It runs last in `build`, so it covers every generated page: Astro pages, the Slidev decks and the redirect stubs.
// Idempotent: a page that already has the tag is left alone. scripts/check-hatena-tag.mjs checks the result.
export const hatenaTag = '<meta name="Hatena::Bookmark" content="nocomment">';
const existingTag = /<meta\b[^>]*\bname="Hatena::Bookmark"[^>]*>/i;

export function addHatenaTag(html, label = 'page') {
	if (existingTag.test(html)) return html;
	const head = /<\/head>/i.exec(html);
	if (!head) throw new Error(`Missing </head>, cannot add the Hatena Bookmark tag: ${label}`);
	return `${html.slice(0, head.index)}${hatenaTag}\n${html.slice(head.index)}`;
}

export function htmlFiles(dir, prefix = '') {
	return readdirSync(join(dir, prefix), { withFileTypes: true })
		.flatMap((entry) => entry.isDirectory() ? htmlFiles(dir, `${prefix}${entry.name}/`) : entry.name.endsWith('.html') ? [`${prefix}${entry.name}`] : []);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
	const dist = resolve(process.argv[2] ?? 'dist');
	const files = htmlFiles(dist);
	if (files.length === 0) throw new Error(`No HTML files under ${dist}`);
	let added = 0;
	for (const file of files) {
		const path = join(dist, file);
		const before = readFileSync(path, 'utf8');
		const after = addHatenaTag(before, file);
		if (after !== before) {
			writeFileSync(path, after);
			added += 1;
		}
	}
	console.log(`Added the Hatena Bookmark tag to ${added} of ${files.length} HTML files.`);
}
