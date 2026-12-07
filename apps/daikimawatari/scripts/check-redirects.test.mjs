import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { findRedirectProblems } from './check-redirects.mjs';
import { buildRedirects, mapOldUrl } from './build-redirects.mjs';

const dist = mkdtempSync(join(tmpdir(), 'daiki-redirects-'));
for (const page of ['articles/ja/a/index.html', 'slides/en/cfp/index.html', 'resume/index.html']) {
  mkdirSync(dirname(join(dist, page)), { recursive: true });
  writeFileSync(join(dist, page), '<html></html>');
}
const old = ['/articles/a/', '/resume/'];

test('a complete rule set passes', () => {
  const result = findRedirectProblems(dist, old, '/articles/a/ /articles/ja/a/ 301\n');
  assert.deepEqual(result.problems, []);
  assert.equal(result.rules, 1);
});

test('an old URL that is gone and not redirected fails', () => {
  assert.match(findRedirectProblems(dist, old, '').problems.join('\n'), /gone and not redirected: \/articles\/a\//);
});

test('a rule that points to a missing page fails', () => {
  assert.match(findRedirectProblems(dist, old, '/articles/a/ /articles/ja/missing/ 301\n').problems.join('\n'), /target does not exist/);
});

test('a rule that hides a page that still exists fails', () => {
  assert.match(findRedirectProblems(dist, old, '/articles/a/ /articles/ja/a/ 301\n/resume/ /articles/ja/a/ 301\n').problems.join('\n'), /still exists/);
});

test('a source that is not an old URL fails', () => {
  assert.match(findRedirectProblems(dist, old, '/articles/a/ /articles/ja/a/ 301\n/extra/ /articles/ja/a/ 301\n').problems.join('\n'), /not an old URL/);
});

test('the generator rejects an old URL that has no rule', () => {
  assert.throws(() => buildRedirects(dist, ['/unknown/']), /no redirect rule/);
});

test('mapOldUrl covers each moved section', () => {
  assert.equal(mapOldUrl('/articles/2024-01-01-init/'), '/articles/ja/2024-01-01-init/');
  assert.equal(mapOldUrl('/articles/en/x/'), null);
  assert.equal(mapOldUrl('/og/articles/2024-01-01-init.png'), '/og/articles/ja/2024-01-01-init.png');
  assert.equal(mapOldUrl('/slides/2025-08-08-midas-ai/'), '/slides/ja/2025-08-08-midas-ai/');
  assert.equal(mapOldUrl('/slides/2026-02-13-databricks-cfp-demo/'), '/slides/en/2026-02-13-databricks-cfp-demo/');
  assert.equal(mapOldUrl('/resume/05-genda/'), '/resume/ja/05-genda/');
  assert.equal(mapOldUrl('/en/resume/'), '/resume/en/');
});

test('cleanup', () => rmSync(dist, { recursive: true, force: true }));
