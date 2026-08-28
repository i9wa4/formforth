import assert from 'node:assert/strict';
import { validateArticleId } from '../src/content/article-id.mjs';

assert.equal(
	validateArticleId('2026-08-28-welcome-to-the-workbench'),
	'2026-08-28-welcome-to-the-workbench',
);

for (const invalidId of [
	'2026-08-28_bad-slug',
	'2026-08-28-slug with spaces',
	'2026-08-28-日本語',
	'nested/2026-08-28-slug',
]) {
	assert.throws(() => validateArticleId(invalidId), /Invalid article ID/);
}

console.log('Article ID validation rejects bounded invalid IDs before route emission.');
