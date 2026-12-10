// Build check on dist: the feeds are well-formed, hold the items the sources say, keep one guid per item across
// feeds, and are linked only where they exist. Feeds: /<lang>/rss.xml (all content of a language) and
// /<lang>/tags/<tag>/rss.xml for each tag in the feed tag list, in each language where the tag has a published item.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import * as yaml from 'js-yaml';
import { contentFile, contentNames } from '../src/lib/content-files.mjs';
import { feedTags } from '../src/lib/feed-tags.mjs';
import { feedTagProblems, site, tagFeeds } from '../src/lib/feeds.mjs';
import { groupByTag } from '../src/lib/tags.mjs';
import { LANGS } from '../src/lib/site-text.mjs';

// Well-formedness without a dependency: tags must nest and close, and there must be one root.
export const wellFormed = (xml) => {
  const body = xml.replace(/^<\?xml[^>]*\?>\s*/, '');
  const stack = [];
  let roots = 0;
  for (const match of body.matchAll(/<(\/?)([A-Za-z][\w:-]*)([^>]*?)(\/?)>/g)) {
    const [, closing, name, , selfClosing] = match;
    if (selfClosing) continue;
    if (closing) { if (stack.pop() !== name) return false; } else { if (stack.length === 0) roots += 1; stack.push(name); }
  }
  const text = body.replace(/<[^>]*>/g, '');
  return stack.length === 0 && roots === 1 && !/<[^>]*$/.test(body) && !/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;)/.test(text);
};

// Items of a feed: { title, link, guid, guidIsPermalink, description, pubDate }
export const itemsOf = (xml) => [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => {
  const field = (name) => new RegExp(`<${name}(?: [^>]*)?>([\\s\\S]*?)</${name}>`).exec(item)?.[1];
  return { title: field('title'), link: field('link'), guid: field('guid'), guidIsPermalink: /<guid isPermaLink="true">/.test(item), description: field('description'), pubDate: field('pubDate') };
});

// What a reader sees after decoding the XML text once: the five XML entities.
export const decodeXml = (text) => text.replace(/&(lt|gt|quot|apos|amp);/g, (_, name) => ({ lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' })[name]);

// `feeds`: { path: xml }. `expected`: { path: count }. Returns the problems.
export const findFeedProblems = (feeds, expected) => {
  const problems = [];
  for (const path of Object.keys(expected)) if (!(path in feeds)) problems.push(`Missing feed ${path}`);
  for (const path of Object.keys(feeds)) if (!(path in expected)) problems.push(`A feed nobody asked for: ${path}`);
  const all = new Map(); // link -> guid, from the all-content feeds
  for (const [path, xml] of Object.entries(feeds)) {
    if (!wellFormed(xml)) { problems.push(`${path} is not well-formed XML`); continue; }
    if (!/^<\?xml version="1\.0" encoding="UTF-8"\?>\s*<rss version="2\.0" xmlns:atom="http:\/\/www\.w3\.org\/2005\/Atom"><channel>/.test(xml)) problems.push(`${path}: not an RSS 2.0 channel with the Atom namespace`);
    const channel = xml.replace(/<item>[\s\S]*?<\/item>/g, '');
    for (const name of ['title', 'link', 'description']) if (!new RegExp(`<${name}>[^<]+</${name}>`).test(channel)) problems.push(`${path}: the channel needs a ${name}`);
    // The channel names its own address and its language (the first part of the path).
    const selfLinks = [...channel.matchAll(/<atom:link\b[^>]*>/g)].map(([tag]) => tag).filter((tag) => /\brel="self"/.test(tag));
    if (selfLinks.length !== 1 || !selfLinks[0].includes(`href="${site}${path}"`) || !/\btype="application\/rss\+xml"/.test(selfLinks[0])) problems.push(`${path}: the channel needs one atom:link rel="self" with the address ${site}${path}`);
    const language = /<language>([^<]*)<\/language>/.exec(channel)?.[1];
    if (language !== path.split('/')[1]) problems.push(`${path}: the channel language is ${JSON.stringify(language)}, expected ${JSON.stringify(path.split('/')[1])}`);
    const items = itemsOf(xml);
    if (path in expected && items.length !== expected[path]) problems.push(`${path}: ${items.length} items, expected ${expected[path]}`);
    const itemOfGuid = new Map(); // guid -> link of the first item that has it, to catch two items sharing one guid
    for (const item of items) {
      if (item.guid && itemOfGuid.has(item.guid)) problems.push(`${path}: two items share the guid ${item.guid} (${itemOfGuid.get(item.guid)} and ${item.link})`);
      else if (item.guid) itemOfGuid.set(item.guid, item.link);
      for (const name of ['title', 'link', 'guid', 'description', 'pubDate']) if (!item[name]) problems.push(`${path}: an item lacks ${name} (${item.link ?? item.title})`);
      // A reader decodes the description once and reads it as HTML: a bare "<" or "&" would be taken as a tag or an entity.
      if (item.description && /<|&(?!(?:amp|lt|gt|quot|apos|#\d+);)/.test(decodeXml(item.description))) problems.push(`${path}: the description of ${item.link} has an unescaped < or & for HTML readers`);
      if (item.pubDate && Number.isNaN(Date.parse(item.pubDate))) problems.push(`${path}: bad pubDate on ${item.link}`);
      if (/\/tags\/[^/]+\/rss\.xml$/.test(path)) continue;
      all.set(item.link, item.guid);
    }
  }
  // A tag feed item carries the same guid as the same item in the all-content feed.
  for (const [path, xml] of Object.entries(feeds)) {
    if (!/\/tags\/[^/]+\/rss\.xml$/.test(path) || !wellFormed(xml)) continue;
    for (const item of itemsOf(xml)) if (all.get(item.link) !== item.guid) problems.push(`${path}: ${item.link} has another guid than in the all-content feed`);
  }
  return problems;
};

// A page links a feed only where one exists: the all-content feed of its language, plus its own tag feed.
export const feedLinkProblems = (path, html, lang, tagFeedHref) => {
  const problems = [];
  const links = [...html.matchAll(/<link\b[^>]*type="application\/rss\+xml"[^>]*>/g)].map((m) => /href="([^"]+)"/.exec(m[0])?.[1]);
  const wanted = [`/${lang}/rss.xml`, ...(tagFeedHref ? [tagFeedHref] : [])].sort();
  if (JSON.stringify([...links].sort()) !== JSON.stringify(wanted)) problems.push(`${path}: feed links ${JSON.stringify(links)}, expected ${JSON.stringify(wanted)}`);
  const visible = [...html.matchAll(/<a\b(?=[^>]*\bhref="([^"]*rss\.xml)")(?=[^>]*\baria-label="RSS")[^>]*>/g)].map((m) => m[1]);
  if (tagFeedHref ? JSON.stringify(visible) !== JSON.stringify([tagFeedHref]) : visible.length > 0) problems.push(`${path}: visible RSS links ${JSON.stringify(visible)}, expected ${tagFeedHref ? JSON.stringify([tagFeedHref]) : 'none'}`);
  return problems;
};

if (process.argv[1]?.endsWith('check-feeds.mjs')) {
  const items = ['articles', 'slides'].flatMap((section) => contentNames(section).flatMap((name) => {
    const data = yaml.load(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(contentFile(section, name), 'utf8'))[1]);
    // A page with `listed: false` is in no feed and no tag page, so it does not count here.
    return data.draft === false && data.listed !== false ? [{ lang: name.split('/')[0], tags: data.tags ?? [], draft: false }] : [];
  }));
  const groups = groupByTag(items);
  assert.deepEqual(feedTagProblems(feedTags, groups), [], 'A listed feed tag has no items');
  const expected = {};
  for (const lang of LANGS) expected[`/${lang}/rss.xml`] = items.filter((item) => item.lang === lang).length;
  for (const { lang, tag, items: tagged } of tagFeeds(feedTags, groups)) expected[`/${lang}/tags/${tag}/rss.xml`] = tagged.length;
  const feeds = {};
  for (const file of readdirSync('dist', { recursive: true }).map(String).filter((f) => f.endsWith('rss.xml'))) feeds[`/${file}`] = readFileSync(join('dist', file), 'utf8');
  const problems = findFeedProblems(feeds, expected);
  // Links: every tag page and top; a listed tag's page in a language that has its feed links it.
  for (const [lang, tags] of groups) {
    for (const tag of tags.keys()) {
      const href = `/${lang}/tags/${tag}/rss.xml`;
      problems.push(...feedLinkProblems(`/${lang}/tags/${tag}/`, readFileSync(join('dist', lang, 'tags', tag, 'index.html'), 'utf8'), lang, href in expected ? href : undefined));
    }
    const top = readFileSync(join('dist', lang, 'index.html'), 'utf8');
    problems.push(...feedLinkProblems(`/${lang}/`, top, lang, undefined).filter((p) => !p.includes('visible RSS')));
    if (!new RegExp(`<a\\b(?=[^>]*\\bhref="/${lang}/rss\\.xml")(?=[^>]*\\baria-label="RSS")[^>]*>`).test(top)) problems.push(`/${lang}/: the RSS link (icon, named RSS) to the all-content feed is missing`);
  }
  assert.deepEqual(problems, [], `Feed problems:\n${problems.join('\n')}`);
  console.log(`Feed check passed: ${Object.keys(feeds).length} feeds (${Object.entries(expected).map(([p, n]) => `${p} ${n}`).join(', ')}), one guid per item across feeds, RSS links only where a feed exists.`);
}
