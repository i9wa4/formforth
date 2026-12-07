import { getCollection } from 'astro:content';
import oldUrlList from '../../scripts/old-urls.txt?raw';

const site = 'https://daikimawatari.formforth.com';
const escapeXml = (value: string) => value.replace(/[<>&"']/g, (character) => ({
  '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;',
})[character] ?? character);

// Items that were already in the feed keep the guid they had, so feed readers do not show them
// as new when the URLs move. Before the language folders, Japanese articles lived at
// /articles/<slug>/ and decks at /slides/<deck>/; English articles did not move.
const oldUrls = new Set(oldUrlList.split('\n').filter(Boolean));
const legacyPath = (section: string, id: string) => {
  if (section === 'slides') return `/slides/${id.replace(/^(ja|en)\//, '')}/`;
  return id.startsWith('ja/') ? `/articles/${id.slice('ja/'.length)}/` : `/articles/${id}/`;
};

export async function GET() {
  const [articles, slides] = await Promise.all([
    getCollection('articles', ({ data }) => !data.draft),
    getCollection('slides', ({ data }) => !data.draft),
  ]);
  const items = [
    ...articles.map((entry) => ({ entry, section: 'articles' })),
    ...slides.map((entry) => ({ entry, section: 'slides' })),
  ].sort((a, b) => b.entry.data.publishedAt.valueOf() - a.entry.data.publishedAt.valueOf());
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Daiki Mawatari</title><link>${site}/</link><description>Articles and slides by Daiki Mawatari.</description>${items.map(({ entry, section }) => {
    const url = `${site}/${section}/${entry.id}/`;
    const legacy = legacyPath(section, entry.id);
    // Moved items keep their old URL as a plain identifier; unmoved and new items use their own URL.
    const guid = legacy !== `/${section}/${entry.id}/` && oldUrls.has(legacy)
      ? `<guid isPermaLink="false">${escapeXml(`${site}${legacy}`)}</guid>`
      : `<guid isPermaLink="true">${escapeXml(url)}</guid>`;
    return `<item><title>${escapeXml(entry.data.title)}</title><link>${escapeXml(url)}</link>${guid}<description>${escapeXml(entry.data.description)}</description><pubDate>${entry.data.publishedAt.toUTCString()}</pubDate></item>`;
  }).join('')}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
