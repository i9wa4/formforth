import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { validateArticleId } from '../src/content/article-id.mjs';

const articlesRoot = resolve('src/content/articles');
const articleSourcePattern = /\.(md|mdx)$/;

function articleSourceFiles(directory = articlesRoot) {
	return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
		const path = resolve(directory, entry.name);

		if (entry.isDirectory()) {
			return articleSourceFiles(path);
		}

		return entry.isFile() && articleSourcePattern.test(entry.name) ? [path] : [];
	});
}

function articleIdFromPath(path) {
	return relative(articlesRoot, path).replaceAll(sep, '/').replace(articleSourcePattern, '');
}

function assertUniqueArticleIds(files = articleSourceFiles()) {
	const filesById = new Map();

	for (const file of files) {
		const id = validateArticleId(articleIdFromPath(file));
		filesById.set(id, [...(filesById.get(id) ?? []), file]);
	}

	const duplicateEntries = [...filesById].filter(([, paths]) => paths.length > 1);

	if (duplicateEntries.length > 0) {
		const details = duplicateEntries
			.map(([id, paths]) => `${id}: ${paths.map((path) => relative(process.cwd(), path)).join(', ')}`)
			.join('; ');
		throw new Error(`Duplicate article ID across Markdown/MDX sources: ${details}`);
	}
}

assert.equal(
	validateArticleId('2026-08-28-welcome-to-the-workbench'),
	'2026-08-28-welcome-to-the-workbench',
);

for (const invalidId of [
	'2026-08-28_bad-slug',
	'2026-08-28-slug with spaces',
	'2026-08-28-日本語',
]) {
	assert.throws(() => validateArticleId(invalidId), /Invalid article ID/);
}

assert.throws(
	() => validateArticleId('nested/2026-08-28-slug'),
	/Nested published article sources are not supported/,
);

assertUniqueArticleIds();

console.log('Article ID validation rejects bounded invalid IDs and duplicate article sources before route emission.');
