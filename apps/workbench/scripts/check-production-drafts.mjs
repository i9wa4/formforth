import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { validateArticleId } from '../src/content/article-id.mjs';

const articlesRoot = resolve('src/content/articles');
const draftSource = resolve(articlesRoot, '2026-08-29-draft-workbench-note.md');
const publishedId = '2026-08-28-welcome-to-the-workbench';
const outputRoot = resolve('dist');

assert.equal(existsSync(draftSource), true, `Required draft fixture is missing: ${draftSource}`);

const draftSourceContents = readFileSync(draftSource, 'utf8');
const frontmatter = draftSourceContents.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1];
assert.ok(frontmatter, `Draft fixture has no frontmatter: ${draftSource}`);

const draftValues = [...frontmatter.matchAll(/^draft:\s*(.+?)\s*$/gm)].map((match) => match[1]);
assert.equal(draftValues.length, 1, `Draft fixture must declare one draft field: ${draftSource}`);
assert.ok(
	draftValues[0] === 'true' || draftValues[0] === 'false',
	`Draft fixture draft field must be an unquoted boolean: ${draftSource}`,
);
assert.equal(draftValues[0] === 'true', true, `Draft fixture must declare draft: true: ${draftSource}`);

const draftId = validateArticleId(relative(articlesRoot, draftSource).replace(/\.md$/, ''));

execFileSync('pnpm', ['build'], { stdio: 'inherit' });

const articleIndex = readFileSync(resolve(outputRoot, 'articles/index.html'), 'utf8');
const draftRoute = resolve(outputRoot, 'articles', draftId, 'index.html');
const publishedRoute = resolve(outputRoot, 'articles', publishedId, 'index.html');

assert.match(articleIndex, new RegExp(publishedId));
assert.equal(existsSync(publishedRoute), true, `Production build omitted published route: ${publishedRoute}`);
assert.doesNotMatch(articleIndex, new RegExp(draftId));
assert.equal(existsSync(draftRoute), false, `Production build emitted draft route: ${draftRoute}`);

console.log('Fresh production output includes published articles and excludes draft indexes and static routes.');
