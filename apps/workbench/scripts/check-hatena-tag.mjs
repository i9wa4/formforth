import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

// Every built HTML page must carry exactly one <meta name="Hatena::Bookmark" content="nocomment">.
// Matches the name and content attributes, not the exact bytes, so Astro's or the post-build step's form both pass.
const dist = resolve(process.argv[2] ?? 'dist');
const tag = /<meta\b[^>]*\bname="Hatena::Bookmark"[^>]*>/gi;
const htmlFiles = (dir, prefix = '') => readdirSync(join(dir, prefix), { withFileTypes: true })
	.flatMap((entry) => entry.isDirectory() ? htmlFiles(dir, `${prefix}${entry.name}/`) : entry.name.endsWith('.html') ? [`${prefix}${entry.name}`] : []);

const files = htmlFiles(dist);
const problems = [];
if (files.length === 0) problems.push(`No HTML files under ${dist}`);
for (const file of files) {
	const found = readFileSync(join(dist, file), 'utf8').match(tag) ?? [];
	if (found.length !== 1) problems.push(`${file}: expected exactly one Hatena Bookmark tag, found ${found.length}`);
	else if (!/\bcontent="nocomment"/i.test(found[0])) problems.push(`${file}: the Hatena Bookmark tag must have content="nocomment"`);
}
if (problems.length > 0) {
	console.error(problems.slice(0, 20).join('\n') + (problems.length > 20 ? `\n... and ${problems.length - 20} more` : ''));
	process.exit(1);
}
console.log(`Checked the Hatena Bookmark tag on ${files.length} HTML files.`);
