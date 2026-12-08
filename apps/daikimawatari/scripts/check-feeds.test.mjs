import assert from 'node:assert/strict';
import test from 'node:test';
import { feedTagProblems, renderFeed, tagFeeds } from '../src/lib/feeds.mjs';
import { feedLinkProblems, findFeedProblems, wellFormed } from './check-feeds.mjs';

const item = (n, guid = `g${n}`) => ({ title: `T${n}`, url: `https://x/${n}/`, guid: `<guid isPermaLink="false">${guid}</guid>`, description: 'd & e', pubDate: new Date(2026, 0, n).toUTCString() });
const feed = (...items) => renderFeed({ title: 'Daiki Mawatari', link: 'https://x/', description: 'desc', items });

test('a feed from renderFeed is well-formed and escapes text', () => {
  const xml = feed(item(1));
  assert.ok(wellFormed(xml));
  assert.ok(xml.includes('d &amp; e'));
});

test('broken XML is caught: an unclosed tag, a bare ampersand, two roots', () => {
  assert.equal(wellFormed('<rss><channel><title>a</channel></rss>'), false);
  assert.equal(wellFormed('<rss><channel><title>a & b</title></channel></rss>'), false);
  assert.equal(wellFormed('<rss></rss><rss></rss>'), false);
});

test('counts, missing feeds and unexpected feeds are reported', () => {
  const feeds = { '/ja/rss.xml': feed(item(1), item(2)) };
  assert.deepEqual(findFeedProblems(feeds, { '/ja/rss.xml': 2 }), []);
  assert.match(findFeedProblems(feeds, { '/ja/rss.xml': 3 }).join('\n'), /2 items, expected 3/);
  assert.match(findFeedProblems(feeds, { '/ja/rss.xml': 2, '/en/rss.xml': 1 }).join('\n'), /Missing feed \/en\/rss\.xml/);
  assert.match(findFeedProblems({ ...feeds, '/ja/tags/x/rss.xml': feed(item(1)) }, { '/ja/rss.xml': 2 }).join('\n'), /A feed nobody asked for/);
});

test('a tag feed item must carry the guid of the same item in the all-content feed', () => {
  const all = feed(item(1, 'old-1'), item(2));
  const same = { '/ja/rss.xml': all, '/ja/tags/g/rss.xml': feed(item(1, 'old-1')) };
  assert.deepEqual(findFeedProblems(same, { '/ja/rss.xml': 2, '/ja/tags/g/rss.xml': 1 }), []);
  const other = { '/ja/rss.xml': all, '/ja/tags/g/rss.xml': feed(item(1, 'new-1')) };
  assert.match(findFeedProblems(other, { '/ja/rss.xml': 2, '/ja/tags/g/rss.xml': 1 }).join('\n'), /another guid than in the all-content feed/);
});

test('a missing item field is reported', () => {
  const broken = feed(item(1)).replace('<description>d &amp; e</description>', '');
  assert.match(findFeedProblems({ '/ja/rss.xml': broken }, { '/ja/rss.xml': 1 }).join('\n'), /lacks description/);
});

const groups = new Map([['ja', new Map([['genda', [1, 2]], ['ai', [3]]])], ['en', new Map([['genda', [4]]])]]);

test('a listed tag gets a feed in each language where it has items', () => {
  assert.deepEqual(tagFeeds(['genda'], groups).map(({ lang, tag, items }) => `${lang}/${tag}/${items.length}`), ['ja/genda/2', 'en/genda/1']);
  assert.deepEqual(tagFeeds(['ai'], groups).map(({ lang, tag }) => `${lang}/${tag}`), ['ja/ai']);
});

test('the guard fails when a listed tag has no items in either language, and passes when one language has it', () => {
  assert.match(feedTagProblems(['gone'], groups).join('\n'), /feed tag "gone" has no published item in any language/);
  assert.match(feedTagProblems(['gone'], groups).join('\n'), /feeds\.feedTags in src\/site\.yaml/, 'the message names the one place the list lives');
  assert.deepEqual(feedTagProblems(['genda', 'ai'], groups), []);
});

test('RSS links appear only where a feed exists', () => {
  const link = (href) => `<link rel="alternate" type="application/rss+xml" title="t" href="${href}">`;
  const plain = `<head>${link('/ja/rss.xml')}</head><body></body>`;
  assert.deepEqual(feedLinkProblems('/ja/tags/ai/', plain, 'ja', undefined), []);
  const withFeed = `<head>${link('/ja/rss.xml')}${link('/ja/tags/genda/rss.xml')}</head><body><a href="/ja/tags/genda/rss.xml">RSS</a></body>`;
  assert.deepEqual(feedLinkProblems('/ja/tags/genda/', withFeed, 'ja', '/ja/tags/genda/rss.xml'), []);
  assert.match(feedLinkProblems('/ja/tags/ai/', withFeed, 'ja', undefined).join('\n'), /feed links/);
  assert.match(feedLinkProblems('/ja/tags/genda/', plain, 'ja', '/ja/tags/genda/rss.xml').join('\n'), /expected/);
});
