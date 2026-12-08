import type { APIRoute, GetStaticPaths } from 'astro';
import { getPages } from '../../../../lib/get-pages';
import { feedTags } from '../../../../lib/feed-tags.mjs';
import { feedTagProblems, guidXml, parseFrozen, renderFeed, site, tagFeedPath, tagFeeds } from '../../../../lib/feeds.mjs';
import { parseId, urlOf } from '../../../../lib/pages.mjs';
import { groupByTag, tagDescription, tagUrl } from '../../../../lib/tags.mjs';
import feedGuids from '../../../../../scripts/feed-guids.tsv?raw';

// The feed of a listed tag in one language: the same items as its tag page, with the same guids as the all-content feed.
const frozen = parseFrozen(feedGuids);

export const getStaticPaths = (async () => {
  const [articles, slides] = await Promise.all([getPages('articles'), getPages('slides')]);
  const groups = groupByTag([...articles, ...slides].map((entry) => ({ lang: parseId(entry.id).lang, tags: entry.data.tags, draft: entry.data.draft, entry })));
  const problems = feedTagProblems(feedTags, groups);
  if (problems.length > 0) throw new Error(problems.join('\n'));
  return tagFeeds(feedTags, groups).map(({ lang, tag, items }) => ({
    params: { lang, tag },
    props: { items: items.map((item) => item.entry).sort((a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf()) },
  }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params, props }) => {
  const { lang, tag } = params as { lang: 'ja' | 'en'; tag: string };
  const items = props.items.map((entry) => ({ title: entry.data.title, url: `${site}${urlOf(entry.id)}`, guid: guidXml(frozen, entry.id, `${site}${urlOf(entry.id)}`), description: entry.data.description, pubDate: entry.data.publishedAt.toUTCString() }));
  const xml = renderFeed({ title: `Daiki Mawatari: ${tag}`, link: `${site}${tagUrl(lang, tag)}`, description: tagDescription(tag), language: lang, selfUrl: `${site}${tagFeedPath(lang, tag)}`, items });
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
