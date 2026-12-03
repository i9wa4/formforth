import { getCollection } from 'astro:content';

const site = 'https://daikimawatari.formforth.com';
const escapeXml = (value: string) => value.replace(/[<>&"']/g, (character) => ({
  '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;',
})[character] ?? character);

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
    return `<item><title>${escapeXml(entry.data.title)}</title><link>${escapeXml(url)}</link><guid isPermaLink="true">${escapeXml(url)}</guid><description>${escapeXml(entry.data.description)}</description><pubDate>${entry.data.publishedAt.toUTCString()}</pubDate></item>`;
  }).join('')}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
