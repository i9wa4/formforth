import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { validateArticleId } from '../src/content/article-id.mjs';
import { parseArticleMetadata } from '../src/content/article-metadata.mjs';

const articlesRoot = resolve('src/content/articles');
const draftSource = resolve(articlesRoot, '2026-08-29-draft-workbench-note.md');
const publishedId = '2026-08-28-welcome-to-the-workbench';
const edgeFixtureId = `2026-09-02-production-yaml-edge-fixture-${process.pid}-${crypto.randomUUID().replaceAll('-', '')}`;
const edgeFixtureSource = resolve(articlesRoot, `${edgeFixtureId}.md`);
const outputRoot = resolve('dist');

assert.equal(existsSync(draftSource), true, `Required draft fixture is missing: ${draftSource}`);

const draftSourceContents = readFileSync(draftSource, 'utf8');
const draftMetadata = parseArticleMetadata(draftSourceContents, relative(articlesRoot, draftSource));
assert.equal(draftMetadata.draft, true, `Draft fixture must declare draft: true: ${draftSource}`);

const draftId = validateArticleId(relative(articlesRoot, draftSource).replace(/\.md$/, ''));

writeFileSync(edgeFixtureSource, `---
title: >-
  Production route
  YAML edge fixture
description: |
  A folded production-route fixture
  must remain a draft.
draft: true # inline YAML comment
---
`, { flag: 'wx' });

let validationError;
try {
	assert.deepEqual(parseArticleMetadata(readFileSync(edgeFixtureSource, 'utf8'), `${edgeFixtureId}.md`), {
		title: 'Production route YAML edge fixture',
		description: 'A folded production-route fixture\nmust remain a draft.\n',
		draft: true,
	});

	execFileSync('pnpm', ['build'], { stdio: 'inherit' });

	const articleIndex = readFileSync(resolve(outputRoot, 'articles/index.html'), 'utf8');
	const draftRoute = resolve(outputRoot, 'articles', draftId, 'index.html');
	const publishedRoute = resolve(outputRoot, 'articles', publishedId, 'index.html');
	const edgeFixtureRoute = resolve(outputRoot, 'articles', edgeFixtureId, 'index.html');

	assert.match(articleIndex, new RegExp(publishedId));
	assert.equal(existsSync(publishedRoute), true, `Production build omitted published route: ${publishedRoute}`);
	assert.doesNotMatch(articleIndex, new RegExp(draftId));
	assert.equal(existsSync(draftRoute), false, `Production build emitted draft route: ${draftRoute}`);
	assert.doesNotMatch(articleIndex, new RegExp(edgeFixtureId));
	assert.equal(existsSync(edgeFixtureRoute), false, `Production build emitted YAML edge fixture route: ${edgeFixtureRoute}`);
} catch (error) {
	validationError = error;
} finally {
	rmSync(edgeFixtureSource, { force: true });
	assert.equal(existsSync(edgeFixtureSource), false, `Production YAML edge fixture cleanup failed: ${edgeFixtureSource}`);
}

if (validationError) throw validationError;

console.log('Fresh production output includes published articles and excludes regular and YAML edge-form draft indexes and static routes.');
