import type { APIRoute, GetStaticPaths } from 'astro';
import { getPages } from '../../lib/get-pages';
import { parseId, urlOf } from '../../lib/pages.mjs';
import { LANGS } from '../../lib/site-text.mjs';
import feedGuids from '../../../scripts/feed-guids.tsv?raw';

import { site as siteConfig } from '../../lib/site.mjs';

const site = siteConfig.origin;
const escapeXml = (value: string) => value.replace(/[<>&"']/g, (character) => ({
  '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;',
})[character] ?? character);

// Items that were already in the feed keep the guid they had, so feed readers do not show them as new when the
// URLs move. scripts/feed-guids.tsv freezes those guids (page id, tab, old path); every item published after it uses
// its own URL. Frozen guids are opaque ids (isPermaLink="false"): the old paths no longer exist.
const frozen = new Map(feedGuids.split('\n').filter(Boolean).map((line) => line.split('\t') as [string, string]));

export const getStaticPaths = (() => LANGS.map((lang) => ({ params: { lang } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) => {
  const lang = params.lang as 'ja' | 'en';
  const [articles, slides] = await Promise.all([
    getPages('articles'),
    getPages('slides'),
  ]);
  const items = [...articles, ...slides]
    .filter((entry) => parseId(entry.id).lang === lang)
    .sort((a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf());
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${siteConfig.name}</title><link>${site}/${lang}/</link><description>Articles and slides by Daiki Mawatari.</description>${items.map((entry) => {
    const url = `${site}${urlOf(entry.id)}`;
    const old = frozen.get(entry.id);
    const guid = old !== undefined
      ? `<guid isPermaLink="false">${escapeXml(`${site}${old}`)}</guid>`
      : `<guid isPermaLink="true">${escapeXml(url)}</guid>`;
    return `<item><title>${escapeXml(entry.data.title)}</title><link>${escapeXml(url)}</link>${guid}<description>${escapeXml(entry.data.description)}</description><pubDate>${entry.data.publishedAt.toUTCString()}</pubDate></item>`;
  }).join('')}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
