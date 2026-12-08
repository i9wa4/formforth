import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { findRedirectProblems, simulate } from './check-redirects.mjs';
import { buildRedirects, mapOldUrl } from './build-redirects.mjs';

const dist = mkdtempSync(join(tmpdir(), 'daiki-redirects-'));
for (const page of ['articles/ja/a/index.html', 'slides/en/cfp/index.html', 'resume/index.html']) {
  mkdirSync(dirname(join(dist, page)), { recursive: true });
  writeFileSync(join(dist, page), '<html></html>');
}
const old = ['/articles/a/', '/resume/'];
const good = '/articles/a/ /articles/ja/a/ 301\n/articles/a /articles/ja/a/ 301\n';
const problemsOf = (text, urls = old) => findRedirectProblems(dist, urls, text).problems.join('\n');

test('a complete rule set passes and is counted', () => {
  const result = findRedirectProblems(dist, old, good);
  assert.deepEqual(result.problems, []);
  assert.equal(result.rules, 2);
  // Request forms: /articles/a/, /articles/a, /resume/, /resume. One 301 each for the moved page,
  // a direct 200 for /resume/, and the host slash hop for /resume.
  assert.deepEqual(result.counts, { forms: 4, direct: 1, hostSlash: 1, redirected: 2 });
});

test('an old URL that is gone and not redirected fails', () => {
  assert.match(problemsOf(''), /Old URL \/articles\/a\/ ends on 404/);
});

test('a moved page without its slash-less twin rule fails', () => {
  assert.match(problemsOf('/articles/a/ /articles/ja/a/ 301\n'), /Old URL \/articles\/a ends on 404/);
});

test('a rule that points to a missing page fails', () => {
  assert.match(problemsOf('/articles/a/ /articles/ja/missing/ 301\n/articles/a /articles/ja/a/ 301\n'), /target does not exist/);
});

test('a rule that hides a page that still exists fails', () => {
  assert.match(problemsOf(`${good}/resume/ /articles/ja/a/ 301\n`), /still exists/);
});

test('a source that is neither an old URL nor its slash-less twin fails', () => {
  assert.match(problemsOf(`${good}/extra/ /articles/ja/a/ 301\n`), /not an old URL or its slash-less twin/);
  assert.match(problemsOf(`${good}/articles/b /articles/ja/a/ 301\n`), /not an old URL or its slash-less twin/);
});

test('a redirect chain fails', () => {
  const urls = ['/articles/a/', '/articles/b/'];
  const text = `${good}/articles/b/ /articles/a/ 301\n/articles/b /articles/a/ 301\n`;
  const result = problemsOf(text, urls);
  assert.match(result, /Redirect chain: \/articles\/b\/ -> \/articles\/a\//);
  assert.match(result, /takes 2 hops/);
});

test('a rule that goes to a page that exists but is the wrong page fails', () => {
  // /resume/ exists, so the chain and missing-target checks pass; only the expected-target check catches it.
  const text = '/articles/a/ /resume/ 301\n/articles/a /resume/ 301\n';
  assert.match(problemsOf(text), /wrong page: \/articles\/a\/ -> \/resume\/ \(expected \/articles\/ja\/a\/\)/);
  assert.match(problemsOf(text), /wrong page: \/articles\/a -> \/resume\/ \(expected \/articles\/ja\/a\/\)/);
});

test('a malformed rule fails', () => {
  assert.match(problemsOf(`${good}/articles/c/ 301\n`), /Malformed redirect rule/);
  assert.match(problemsOf(`${good}/articles/c/ /articles/ja/a/ 302\n`), /Malformed redirect rule/);
});

test('a duplicate rule fails', () => {
  assert.match(problemsOf(`${good}/articles/a/ /articles/ja/a/ 301\n`), /Duplicate redirect rule for \/articles\/a\//);
});

test('more than 2000 rules fail', () => {
  const many = Array.from({ length: 2001 }, (_, i) => `/gone/${i}/ /articles/ja/a/ 301`).join('\n');
  assert.match(problemsOf(`${good}${many}\n`), /Too many static redirect rules: 2003/);
});

test('a target without the trailing slash takes two hops and fails', () => {
  const text = '/articles/a/ /articles/ja/a 301\n/articles/a /articles/ja/a/ 301\n';
  assert.match(problemsOf(text), /Redirect target does not exist|takes 2 hops/);
  assert.deepEqual(simulate(dist, new Map([['/x/', '/articles/ja/a']]), '/x/').hops, ['301', 'host-slash']);
});

test('the host model: slash-less request of a live page takes the host slash hop', () => {
  assert.deepEqual(simulate(dist, new Map(), '/resume'), { hops: ['host-slash'], status: 200, path: '/resume/' });
  assert.deepEqual(simulate(dist, new Map(), '/resume/'), { hops: [], status: 200, path: '/resume/' });
  assert.equal(simulate(dist, new Map(), '/articles/a').status, 404);
});

test('the generator rejects an old URL that has no rule', () => {
  assert.throws(() => buildRedirects(dist, ['/unknown/']), /no redirect rule/);
});

test('the generator writes both forms for a moved page and one rule for a moved file', () => {
  const rules = buildRedirects(dist, ['/articles/a/', '/og/articles/a.png']);
  assert.deepEqual(rules, [['/articles/a/', '/articles/ja/a/'], ['/articles/a', '/articles/ja/a/'], ['/og/articles/a.png', '/og/articles/ja/a.png']]);
});

test('mapOldUrl covers each moved section', () => {
  assert.equal(mapOldUrl('/articles/2024-01-01-init/'), '/articles/ja/2024-01-01-init/');
  assert.equal(mapOldUrl('/articles/en/x/'), null);
  assert.equal(mapOldUrl('/og/articles/2024-01-01-init.png'), '/og/articles/ja/2024-01-01-init.png');
  assert.equal(mapOldUrl('/slides/2025-08-08-midas-ai/'), '/slides/ja/2025-08-08-midas-ai/');
  assert.equal(mapOldUrl('/slides/2026-02-13-databricks-cfp-demo/'), '/slides/en/2026-02-13-databricks-cfp-demo/');
  assert.equal(mapOldUrl('/resume/05-genda/'), '/ja/resume/05-genda/');
  // /en/resume/ is a live page again, so it needs no rule.
  assert.equal(mapOldUrl('/en/resume/'), null);
});

test('cleanup', () => rmSync(dist, { recursive: true, force: true }));
