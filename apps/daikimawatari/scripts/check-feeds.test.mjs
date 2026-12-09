import assert from 'node:assert/strict';
import test from 'node:test';
import { escapeHtml, feedTagProblems, renderFeed, site, tagFeeds } from '../src/lib/feeds.mjs';
import { decodeXml, feedLinkProblems, findFeedProblems, wellFormed } from './check-feeds.mjs';

const item = (n, guid = `g${n}`) => ({ title: `T${n}`, url: `https://x/${n}/`, guid: `<guid isPermaLink="false">${guid}</guid>`, description: 'd & e', pubDate: new Date(2026, 0, n).toUTCString() });
const feedAt = (path, ...items) => renderFeed({ title: 'Daiki Mawatari', link: 'https://x/', description: 'desc', language: path.split('/')[1], selfUrl: `${site}${path}`, items });
const feed = (...items) => feedAt('/ja/rss.xml', ...items);

test('a feed from renderFeed is well-formed and escapes text', () => {
  const xml = feed(item(1));
  assert.ok(wellFormed(xml));
  assert.ok(xml.includes('d &amp;amp; e'), 'the description is HTML-escaped, then XML-escaped');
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
  assert.match(findFeedProblems({ ...feeds, '/ja/tags/x/rss.xml': feedAt('/ja/tags/x/rss.xml', item(1)) }, { '/ja/rss.xml': 2 }).join('\n'), /A feed nobody asked for/);
});

test('a tag feed item must carry the guid of the same item in the all-content feed', () => {
  const all = feed(item(1, 'old-1'), item(2));
  const same = { '/ja/rss.xml': all, '/ja/tags/g/rss.xml': feedAt('/ja/tags/g/rss.xml', item(1, 'old-1')) };
  assert.deepEqual(findFeedProblems(same, { '/ja/rss.xml': 2, '/ja/tags/g/rss.xml': 1 }), []);
  const other = { '/ja/rss.xml': all, '/ja/tags/g/rss.xml': feedAt('/ja/tags/g/rss.xml', item(1, 'new-1')) };
  assert.match(findFeedProblems(other, { '/ja/rss.xml': 2, '/ja/tags/g/rss.xml': 1 }).join('\n'), /another guid than in the all-content feed/);
});

test('the channel names its own address and its language, and a feed that does not is reported', () => {
  const path = '/en/tags/genda/rss.xml';
  const xml = feedAt(path, item(1));
  assert.ok(wellFormed(xml));
  assert.ok(xml.includes('<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">'));
  assert.ok(xml.includes(`<atom:link href="${site}${path}" rel="self" type="application/rss+xml"/>`));
  assert.ok(xml.includes('<language>en</language>'));
  const expected = { '/en/rss.xml': 1, [path]: 1 };
  const withTag = (tagXml) => ({ '/en/rss.xml': feedAt('/en/rss.xml', item(1)), [path]: tagXml });
  assert.deepEqual(findFeedProblems(withTag(xml), expected), []);
  assert.match(findFeedProblems(withTag(xml.replace(`${site}${path}`, `${site}/ja/rss.xml`)), expected).join('\n'), /needs one atom:link rel="self"/);
  assert.match(findFeedProblems(withTag(xml.replace('<language>en</language>', '')), expected).join('\n'), /channel language/);
});

test('a description with <C-w> and & reaches readers as HTML text, a title stays plain text', () => {
  const tricky = { ...item(1), title: 'A & B', description: 'Press <C-w> then x & y' };
  const xml = feed(tricky);
  assert.ok(wellFormed(xml));
  assert.ok(xml.includes('<description>Press &amp;lt;C-w&amp;gt; then x &amp;amp; y</description>'));
  assert.ok(xml.includes('<title>A &amp; B</title>'));
  assert.equal(escapeHtml('<a href="x">&amp;</a>'), '&lt;a href="x"&gt;&amp;amp;&lt;/a&gt;');
  assert.deepEqual(findFeedProblems({ '/ja/rss.xml': xml }, { '/ja/rss.xml': 1 }), []);
  // The old output (XML-escaped once) is caught: decoding it gives a tag.
  const old = xml.replace('Press &amp;lt;C-w&amp;gt; then x &amp;amp; y', 'Press &lt;C-w&gt; then x &amp; y');
  assert.equal(decodeXml('&lt;C-w&gt; &amp; &quot;'), '<C-w> & "');
  assert.match(findFeedProblems({ '/ja/rss.xml': old }, { '/ja/rss.xml': 1 }).join('\n'), /unescaped < or &/);
});

test('two items in one feed with the same guid are reported, once per extra item, and distinct guids pass', () => {
  assert.deepEqual(findFeedProblems({ '/ja/rss.xml': feed(item(1, 'same-1'), item(2, 'other-2')) }, { '/ja/rss.xml': 2 }), []);
  const problems = findFeedProblems({ '/ja/rss.xml': feed(item(1, 'dup'), item(2, 'ok-2'), item(3, 'dup')) }, { '/ja/rss.xml': 3 });
  assert.equal(problems.length, 1);
  assert.match(problems[0], /\/ja\/rss\.xml: two items share the guid dup \(https:\/\/x\/1\/ and https:\/\/x\/3\/\)/);
  // The same guid in two different feeds is fine: a tag feed repeats the all-content feed's guids.
  const both = { '/ja/rss.xml': feed(item(1, 'old-1'), item(2)), '/ja/tags/g/rss.xml': feedAt('/ja/tags/g/rss.xml', item(1, 'old-1')) };
  assert.deepEqual(findFeedProblems(both, { '/ja/rss.xml': 2, '/ja/tags/g/rss.xml': 1 }), []);
});

test('a missing item field is reported', () => {
  const broken = feed(item(1)).replace('<description>d &amp;amp; e</description>', '');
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
  const withFeed = `<head>${link('/ja/rss.xml')}${link('/ja/tags/genda/rss.xml')}</head><body><a href="/ja/tags/genda/rss.xml" aria-label="RSS"><svg aria-hidden="true"></svg></a></body>`;
  assert.deepEqual(feedLinkProblems('/ja/tags/genda/', withFeed, 'ja', '/ja/tags/genda/rss.xml'), []);
  assert.match(feedLinkProblems('/ja/tags/ai/', withFeed, 'ja', undefined).join('\n'), /feed links/);
  const textOnly = `<head>${link('/ja/rss.xml')}${link('/ja/tags/genda/rss.xml')}</head><body><a href="/ja/tags/genda/rss.xml">RSS</a></body>`;
  assert.match(feedLinkProblems('/ja/tags/genda/', textOnly, 'ja', '/ja/tags/genda/rss.xml').join('\n'), /visible RSS links/, 'a text-only link without the aria-label is not the icon link');
  assert.match(feedLinkProblems('/ja/tags/genda/', plain, 'ja', '/ja/tags/genda/rss.xml').join('\n'), /expected/);
});
