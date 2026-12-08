// Feed building, in one place and free of Astro so node --test can import it.
import { site as siteConfig } from './site.mjs';

export const site = siteConfig.origin;

export const feedPath = (lang) => `/${lang}/rss.xml`;
export const tagFeedPath = (lang, tag) => `/${lang}/tags/${tag}/rss.xml`;

export const escapeXml = (value) => value.replace(/[<>&"']/g, (character) => ({
  '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;',
})[character] ?? character);

// A feed description is HTML that is then written as XML text. Readers decode the XML once and read the result as HTML,
// so a literal "<C-w>" in a description must reach them as &lt;C-w&gt; (which is &amp;lt;C-w&amp;gt; in the XML).
// Titles are plain text in RSS and only get the XML escape.
export const escapeHtml = (value) => value.replace(/[<>&]/g, (character) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[character] ?? character);

// scripts/feed-guids.tsv: page id, tab, the path the item had when the URLs moved.
export const parseFrozen = (tsv) => new Map(tsv.split('\n').filter(Boolean).map((line) => line.split('\t')));

// Items that were already in the feed keep their guid (an opaque id); every other item uses its own URL.
export const guidXml = (frozen, id, url) => {
  const old = frozen.get(id);
  return old !== undefined
    ? `<guid isPermaLink="false">${escapeXml(`${site}${old}`)}</guid>`
    : `<guid isPermaLink="true">${escapeXml(url)}</guid>`;
};

// The channel names its own address (atom:link rel="self", which feed readers and validators expect) and its language.
// selfUrl: the absolute URL of this feed. items: [{ title, url, guid (xml), description, pubDate }]
export const renderFeed = ({ title, link, description, language, selfUrl, items }) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${escapeXml(title)}</title><link>${escapeXml(link)}</link><description>${escapeXml(escapeHtml(description))}</description><language>${escapeXml(language)}</language><atom:link href="${escapeXml(selfUrl)}" rel="self" type="application/rss+xml"/>${items.map((item) => `<item><title>${escapeXml(item.title)}</title><link>${escapeXml(item.url)}</link>${item.guid}<description>${escapeXml(escapeHtml(item.description))}</description><pubDate>${item.pubDate}</pubDate></item>`).join('')}</channel></rss>`;

// The feeds a tag list asks for: one per listed tag and language where the tag has at least one published item.
// groups: Map<lang, Map<tag, items[]>> (see groupByTag in tags.mjs).
export const tagFeeds = (feedTags, groups) => [...groups].flatMap(([lang, tags]) => feedTags.filter((tag) => tags.has(tag)).map((tag) => ({ lang, tag, items: tags.get(tag) })));

// The guard: a listed tag with no items in ANY language (renamed or removed) would silently lose its feed, so the build fails.
// A tag empty in one language only just has no feed there.
export const feedTagProblems = (feedTags, groups) => feedTags
  .filter((tag) => ![...groups.values()].some((tags) => tags.has(tag)))
  .map((tag) => `The feed tag "${tag}" has no published item in any language: rename or remove it in the feed tag list (feeds.feedTags in src/site.yaml), or restore the tag`);
