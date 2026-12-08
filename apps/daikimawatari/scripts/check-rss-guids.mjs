// Build check: the feeds must not make subscribers see old items as new. scripts/feed-guids.tsv freezes the guid of
// every item the feed had when the URLs moved (page id, tab, old path). Every frozen item that is still published
// must appear in its language's feed with that guid, as an opaque id (`isPermaLink="false"`). An item that is not
// frozen is new: its guid is its own URL. A frozen item that is no longer published is not required to keep its guid.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const site = 'https://daikimawatari.formforth.com';
const guidsOf = (xml) => [...xml.matchAll(/<link>([^<]*)<\/link><guid isPermaLink="(true|false)">([^<]*)<\/guid>/g)].map((m) => ({ link: m[1], permalink: m[2] === 'true', value: m[3] }));

// The frozen rows: { id: '<lang>/<section>/<name>', guid: '/old/path/' }.
export const readFrozen = (file = join(import.meta.dirname, 'feed-guids.tsv')) =>
  readFileSync(file, 'utf8').split('\n').filter(Boolean).map((line) => { const [id, guid] = line.split('\t'); return { id, guid }; });

// xmlByLang: { ja: '<rss…', en: '<rss…' }; isPublished(id) says whether the item's page still exists.
export const findGuidProblems = (xmlByLang, frozen, isPublished = () => true) => {
  const problems = [];
  const byGuid = new Map();
  let total = 0;
  for (const [lang, xml] of Object.entries(xmlByLang)) {
    for (const item of guidsOf(xml)) {
      total += 1;
      byGuid.set(item.value, { ...item, lang });
    }
  }
  const frozenGuids = new Set(frozen.map((row) => `${site}${row.guid}`));
  let kept = 0;
  for (const row of frozen) {
    if (!isPublished(row.id)) continue;
    const item = byGuid.get(`${site}${row.guid}`);
    if (!item || item.lang !== row.id.split('/')[0]) problems.push(`Existing item lost its guid: ${site}${row.guid} (${row.id})`);
    else if (item.permalink) problems.push(`A frozen guid must be an opaque id (isPermaLink="false"): ${site}${row.guid}`);
    else kept += 1;
  }
  for (const [value, item] of byGuid) {
    if (!frozenGuids.has(value) && !(item.permalink && value === item.link)) problems.push(`A new item must use its own URL as a permalink guid: ${value}`);
  }
  return { problems, kept, total };
};

if (process.argv[1]?.endsWith('check-rss-guids.mjs')) {
  const xmlByLang = Object.fromEntries(['ja', 'en'].map((lang) => [lang, readFileSync(join('dist', lang, 'rss.xml'), 'utf8')]));
  const isPublished = (id) => { const [lang, section, ...name] = id.split('/'); return existsSync(join('dist', lang, section, ...name, 'index.html')); };
  const { problems, kept, total } = findGuidProblems(xmlByLang, readFrozen(), isPublished);
  if (problems.length > 0) {
    console.error(`RSS guid check failed (${problems.length}):\n${problems.map((p) => `  ${p}`).join('\n')}`);
    process.exit(1);
  }
  console.log(`RSS guid check passed: ${kept} existing items keep their old guid, ${total} feed items in total (ja and en).`);
}
