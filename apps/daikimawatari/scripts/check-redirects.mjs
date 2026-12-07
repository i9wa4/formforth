// Build check: every URL the site served before the restructure either still exists in `dist`
// or has a 301 rule in `dist/_redirects` that leads to a page that exists. Exits non-zero otherwise.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readOldUrls, urlExists } from './build-redirects.mjs';

// Return the problems found; an empty list means the redirects are complete and safe.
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
  const old = new Set(oldUrls);
  for (const [from, to] of rules) {
    if (!old.has(from)) problems.push(`Redirect source is not an old URL: ${from}`);
    if (urlExists(dist, from)) problems.push(`Redirect source still exists, so the rule would hide a live page: ${from}`);
    if (!urlExists(dist, to)) problems.push(`Redirect target does not exist: ${from} -> ${to}`);
    if (rules.has(to)) problems.push(`Redirect chain: ${from} -> ${to} -> ${rules.get(to)}`);
  }
  for (const path of old) {
    if (!urlExists(dist, path) && !rules.has(path)) problems.push(`Old URL is gone and not redirected: ${path}`);
  }
  return { problems, rules: rules.size };
};

if (process.argv[1]?.endsWith('check-redirects.mjs')) {
  const file = join('dist', '_redirects');
  if (!existsSync(file)) {
    console.error('Missing dist/_redirects; run scripts/build-redirects.mjs after the build');
    process.exit(1);
  }
  const oldUrls = readOldUrls();
  const { problems, rules } = findRedirectProblems('dist', oldUrls, readFileSync(file, 'utf8'));
  if (problems.length > 0) {
    console.error(`Redirect check failed (${problems.length}):\n${problems.map((p) => `  ${p}`).join('\n')}`);
    process.exit(1);
  }
  console.log(`Redirect check passed: ${oldUrls.length} old URLs, ${oldUrls.length - rules} still exist, ${rules} redirected to pages that exist.`);
}
