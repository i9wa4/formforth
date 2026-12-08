import type { APIRoute, GetStaticPaths } from 'astro';
import { getPages } from '../../lib/get-pages';
import { feedPath, guidXml, renderFeed, parseFrozen, site } from '../../lib/feeds.mjs';
import { site as siteConfig } from '../../lib/site.mjs';
import { parseId, urlOf } from '../../lib/pages.mjs';
import { LANGS } from '../../lib/site-text.mjs';
import feedGuids from '../../../scripts/feed-guids.tsv?raw';

// The all-content feed of one language. Items that were in the feed before the URLs moved keep their guid
// (scripts/feed-guids.tsv); every item published after it uses its own URL.
const frozen = parseFrozen(feedGuids);

export const getStaticPaths = (() => LANGS.map((lang) => ({ params: { lang } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) => {
  const lang = params.lang as 'ja' | 'en';
  const [articles, slides] = await Promise.all([getPages('articles'), getPages('slides')]);
  const items = [...articles, ...slides]
    .filter((entry) => parseId(entry.id).lang === lang)
    .sort((a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf())
    .map((entry) => ({ title: entry.data.title, url: `${site}${urlOf(entry.id)}`, guid: guidXml(frozen, entry.id, `${site}${urlOf(entry.id)}`), description: entry.data.description, pubDate: entry.data.publishedAt.toUTCString() }));
  const xml = renderFeed({ title: siteConfig.name, link: `${site}/${lang}/`, description: 'Articles and slides by Daiki Mawatari.', language: lang, selfUrl: `${site}${feedPath(lang)}`, items });
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
