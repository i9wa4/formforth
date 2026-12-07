// Build check: the feed must not make subscribers see old items as new. Every article and deck page that
// was live before the URL restructure (scripts/old-urls.txt) and is still published must keep its old
// URL as the item guid: `<guid isPermaLink="false">` for a moved item, the unchanged URL for one that
// did not move. Links use the new URLs.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readOldUrls } from './build-redirects.mjs';

const site = 'https://daikimawatari.formforth.com';
const guidsOf = (xml) => [...xml.matchAll(/<guid isPermaLink="(true|false)">([^<]*)<\/guid>/g)].map((m) => ({ permalink: m[1] === 'true', value: m[2] }));

// Old item URLs: article and deck pages, not the lists or the article images.
export const oldItemUrls = (oldUrls) => oldUrls.filter((u) => /^\/(articles\/(?!assets\/)[^/]+(\/[^/]+)?|slides\/[^/]+)\/$/.test(u) && !['/articles/', '/slides/'].includes(u));

export const findGuidProblems = (xml, oldUrls) => {
  const problems = [];
  const guids = guidsOf(xml);
  const values = new Set(guids.map((g) => g.value));
  const items = oldItemUrls(oldUrls);
  for (const path of items) {
    if (!values.has(`${site}${path}`)) problems.push(`Existing item lost its guid: ${site}${path}`);
  }
  for (const guid of guids) {
    const path = guid.value.slice(site.length);
    if (!guid.permalink && !items.includes(path)) problems.push(`A non-permalink guid that is not an old item URL: ${guid.value}`);
  }
  return { problems, items: items.length, guids: guids.length };
};

if (process.argv[1]?.endsWith('check-rss-guids.mjs')) {
  const { problems, items, guids } = findGuidProblems(readFileSync(join('dist', 'rss.xml'), 'utf8'), readOldUrls());
  if (problems.length > 0) {
    console.error(`RSS guid check failed (${problems.length}):\n${problems.map((p) => `  ${p}`).join('\n')}`);
    process.exit(1);
  }
  console.log(`RSS guid check passed: ${items} existing items keep their old guid, ${guids} feed items in total.`);
}
