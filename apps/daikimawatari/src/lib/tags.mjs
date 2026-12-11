// Tags, in one place: which tags a language has, and where a tag page lives. Pure, so node --test can import it.
// A tag page exists for every tag used by at least one published article or deck of that language (no threshold).
// The tag list page (/<lang>/tags/) shows every tag of a language with its item count; a tag is also reachable from the "Tags:" line of a page.
export const TAG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const tagUrl = (lang, tag) => {
  if (!TAG_PATTERN.test(tag)) throw new Error(`Invalid tag ${JSON.stringify(tag)}: tags are lowercase kebab-case`);
  return `/${lang}/tags/${tag}/`;
};

// items: [{ lang, tags, draft, listed }] (published, listed items only count; `listed` defaults to true). Returns Map<lang, Map<tag, items[]>>.
export const groupByTag = (items) => {
  const byLang = new Map();
  for (const item of items) {
    if (item.draft || item.listed === false) continue;
    for (const tag of item.tags ?? []) {
      tagUrl(item.lang, tag); // fails the build on a tag that cannot be a URL
      const tags = byLang.get(item.lang) ?? new Map();
      tags.set(tag, [...(tags.get(tag) ?? []), item]);
      byLang.set(item.lang, tags);
    }
  }
  return byLang;
};

// The tags of one language with their item counts (articles and slides together), A to Z by tag name: case-insensitive, plain code-point
// order (digits before letters), the same for every language.
const byName = (a, b) => {
  const [x, y] = [a.tag.toLowerCase(), b.tag.toLowerCase()];
  return x < y ? -1 : x > y ? 1 : 0;
};
export const tagCounts = (items, lang) => [...(groupByTag(items).get(lang) ?? [])]
  .map(([tag, members]) => ({ tag, count: members.length }))
  .sort(byName);

// Every tag page URL, sorted.
export const tagPageUrls = (items) => [...groupByTag(items)].flatMap(([lang, tags]) => [...tags.keys()].map((tag) => tagUrl(lang, tag))).sort();

// Tag pages that exist in both languages are twins of each other: Map<url, twinUrl>, both directions.
export const tagTwins = (items) => {
  const groups = groupByTag(items);
  const twins = new Map();
  for (const tag of groups.get('ja')?.keys() ?? []) {
    if (groups.get('en')?.has(tag)) {
      twins.set(tagUrl('ja', tag), tagUrl('en', tag));
      twins.set(tagUrl('en', tag), tagUrl('ja', tag));
    }
  }
  return twins;
};

export const tagDescription = (tag) => `Articles and slides tagged ${tag}.`;
