// Build check: every URL the site served before the restructure, in the form it was linked
// (with the trailing slash) and, for pages, without it, must end on a page that exists after
// exactly the hops this script models. Exits non-zero otherwise.
//
// Model of the host (Workers static assets):
//   1. `_redirects` is looked up first, on the request path as given. A match is one 301.
//   2. No match: a path with an extension, or ending in `/`, is served if the file exists.
//   3. No match and no trailing slash: if `<path>/index.html` exists the host redirects to `<path>/`
//      (its own slash hop), otherwise 404.
// Allowed outcomes, all ending on a 200:
//   direct       no hop: an old URL that still exists
//   host slash   one host slash hop: a slash-less request for a page that still exists
//   301          exactly one rule: an old URL that moved
// Zero hops for a moved URL, two or more hops, a chain, or a missing target fail.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isPageUrl, mapOldUrl, readOldUrls, slashlessTwin, urlExists } from './build-redirects.mjs';

const hasExtension = (path) => /\.[a-z0-9]+$/i.test(path.split('/').at(-1));

// Follow a request through the host model. Returns the hops taken and the final status.
export const simulate = (dist, rules, request) => {
  const hops = [];
  let path = request;
  for (let step = 0; step < 6; step += 1) {
    if (rules.has(path)) {
      hops.push('301');
      path = rules.get(path);
    } else if (path.endsWith('/') || hasExtension(path)) {
      return { hops, status: urlExists(dist, path) ? 200 : 404, path };
    } else if (urlExists(dist, `${path}/`)) {
      hops.push('host-slash');
      path = `${path}/`;
    } else {
      return { hops, status: 404, path };
    }
  }
  return { hops, status: 508, path };
};

// Every request form of the old URLs: the URL itself, plus the slash-less twin of a page.
export const requestForms = (oldUrls) => oldUrls.flatMap((path) => (isPageUrl(path) ? [path, slashlessTwin(path)] : [path]));

// Return the problems found and the counts; no problems means the redirects are complete and safe.
export const findRedirectProblems = (dist, oldUrls, redirectsText) => {
  const problems = [];
  const rules = new Map();
  for (const line of redirectsText.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))) {
    const fields = line.split(/\s+/);
    if (fields.length !== 3 || fields[2] !== '301') problems.push(`Malformed redirect rule: ${line}`);
    else if (rules.has(fields[0])) problems.push(`Duplicate redirect rule for ${fields[0]}`);
    else rules.set(fields[0], fields[1]);
  }
  if (rules.size > 2000) problems.push(`Too many static redirect rules: ${rules.size} (limit 2000)`);

  // A rule may only be for an old URL or the slash-less twin of an old page URL, nothing else.
  const forms = requestForms(oldUrls);
  const known = new Set(forms);
  const counts = { forms: forms.length, direct: 0, hostSlash: 0, redirected: 0 };
  for (const [from, to] of rules) {
    if (!known.has(from)) problems.push(`Redirect source is not an old URL or its slash-less twin: ${from}`);
    if (urlExists(dist, from)) problems.push(`Redirect source still exists, so the rule would hide a live page: ${from}`);
    if (!urlExists(dist, to)) problems.push(`Redirect target does not exist: ${from} -> ${to}`);
    if (rules.has(to)) problems.push(`Redirect chain: ${from} -> ${to} -> ${rules.get(to)}`);
    // The target must be the page that replaced the old URL, not just any page that exists.
    const expected = mapOldUrl(from.endsWith('/') || hasExtension(from) ? from : `${from}/`);
    if (known.has(from) && to !== expected) problems.push(`Redirect goes to the wrong page: ${from} -> ${to} (expected ${expected})`);
  }
  for (const request of forms) {
    const { hops, status, path } = simulate(dist, rules, request);
    const signature = hops.join(',');
    if (status !== 200) problems.push(`Old URL ${request} ends on ${status} at ${path}`);
    else if (signature === '') counts.direct += 1;
    else if (signature === 'host-slash') counts.hostSlash += 1;
    else if (signature === '301') counts.redirected += 1;
    else problems.push(`Old URL ${request} takes ${hops.length} hops (${signature}); allowed: none, the host slash hop, or exactly one 301`);
  }
  return { problems, rules: rules.size, counts };
};

if (process.argv[1]?.endsWith('check-redirects.mjs')) {
  const file = join('dist', '_redirects');
  if (!existsSync(file)) {
    console.error('Missing dist/_redirects; run scripts/build-redirects.mjs after the build');
    process.exit(1);
  }
  const oldUrls = readOldUrls();
  const { problems, rules, counts } = findRedirectProblems('dist', oldUrls, readFileSync(file, 'utf8'));
  if (problems.length > 0) {
    console.error(`Redirect check failed (${problems.length}):\n${problems.map((p) => `  ${p}`).join('\n')}`);
    process.exit(1);
  }
  console.log(`Redirect check passed: ${oldUrls.length} old URLs, ${counts.forms} request forms (page URLs with and without the trailing slash), ${rules} rules; ${counts.redirected} take exactly one 301 to a 200, ${counts.direct} are a direct 200, ${counts.hostSlash} take only the host slash hop to a 200.`);
}
