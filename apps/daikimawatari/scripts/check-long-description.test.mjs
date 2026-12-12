import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { buildOgSvg, cardDescription, DESCRIPTION_LINES, DESCRIPTION_SIZE } from '../src/lib/og-card.ts';
import { estimateLines, visibleText } from '../src/lib/og-title.mjs';
import { renderFeed } from '../src/lib/feeds.mjs';

// A description has no length limit: it may be as long as a LinkedIn post. The page meta, the feed and the article page keep the
// whole text. The OG card shows at most two lines, ending in an ellipsis, without cutting a word in half (list and tag rows have
// their own clamps).

const english = Array.from({ length: 12 }, (_, i) => `Paragraph ${i + 1} explains how the team builds data platforms, reviews pull requests and ships small changes every day.`).join(' ');
const japanese = Array.from({ length: 12 }, (_, i) => `${i + 1} つ目の段落では、データ基盤の作り方と、小さな変更を毎日出すための進め方を説明します。`).join('');

for (const [lang, text] of [['en', english], ['ja', japanese]]) {
	test(`a long ${lang} description (${text.length} characters) is cut to two lines with an ellipsis on the OG card`, async () => {
		assert.ok(text.length > 500, 'the fixture is long');
		const cut = visibleText(text, DESCRIPTION_SIZE, DESCRIPTION_LINES);
		assert.ok(cut.endsWith('…'), cut);
		assert.ok(estimateLines(cut, DESCRIPTION_SIZE) <= DESCRIPTION_LINES, cut);
		assert.ok(text.startsWith(cut.slice(0, -1).trimEnd()), 'the shown part is the start of the description');
		if (lang === 'en') assert.match(text.slice(cut.length - 1), /^[\s.,]/, `no word is cut in half: ${cut}`);
		const svg = await buildOgSvg(`test/long-${lang}`, 'A long description', text);
		assert.ok(svg.includes('<svg'), 'the card renders');
	});

	test(`a long ${lang} description reaches the feed whole`, () => {
		const xml = renderFeed({ title: 't', link: 'https://example.com/', description: 'd', language: lang, selfUrl: 'https://example.com/rss.xml', items: [{ title: 't', url: 'https://example.com/a/', guid: '<guid>a</guid>', description: text, pubDate: 'Sat, 12 Dec 2026 00:00:00 GMT' }] });
		assert.ok(xml.includes(text), 'the item description is not truncated');
	});
}

test('the content schema puts no length limit on description', () => {
	const schema = readFileSync(new URL('../src/content.config.ts', import.meta.url), 'utf8');
	assert.match(schema, /^\s*description: z\.string\(\),$/m, 'description stays a plain string');
	assert.doesNotMatch(schema, /description:[^\n]*\.(max|length)\(/, 'no .max() or .length() on description');
});

// Descriptions written in paragraphs, as for a LinkedIn post: the page keeps the line breaks; the OG card draws one paragraph.
const paragraphs = {
	en: ['We build data platforms for teams that ship every day.', 'This post explains how we review pull requests, keep changes small and measure what users see.', 'It ends with the checklist we use before each release, and what we would change next time.'].join('\n\n'),
	ja: ['毎日リリースするチームのために、データ基盤を作っています。', 'この記事では、プルリクエストの見方と、変更を小さく保つ方法、利用者から見える数字の測り方を説明します。', '最後に、リリース前に使っているチェックリストと、次に変えたいことをまとめます。'].join('\n\n'),
};

for (const [lang, text] of Object.entries(paragraphs)) {
	test(`a ${lang} description in paragraphs reaches the feed with its line breaks, and the OG card draws it as one paragraph of at most two lines`, async () => {
		assert.ok(text.includes('\n\n'), 'the fixture has paragraphs');
		const xml = renderFeed({ title: 't', link: 'https://example.com/', description: 'd', language: lang, selfUrl: 'https://example.com/rss.xml', items: [{ title: 't', url: 'https://example.com/a/', guid: '<guid>a</guid>', description: text, pubDate: 'Sat, 12 Dec 2026 00:00:00 GMT' }] });
		assert.ok(xml.includes(text), 'the feed keeps the text and its line breaks');
		const shown = cardDescription(text);
		assert.doesNotMatch(shown, /\n/, 'the card draws no line break');
		assert.ok(estimateLines(shown, DESCRIPTION_SIZE) <= DESCRIPTION_LINES, shown);
		assert.ok(shown.endsWith('…'), `a three-paragraph description is cut: ${shown}`);
		const svg = await buildOgSvg(`test/paragraphs-${lang}`, 'Paragraphs', text);
		assert.ok(svg.includes('<svg'), 'the card renders');
	});
}

test('the article page keeps the line breaks of a description under the title', () => {
	const page = readFileSync(new URL('../src/pages/[lang]/articles/[...slug].astro', import.meta.url), 'utf8');
	const lead = /\.lead \{([^}]*)\}/.exec(page)?.[1] ?? '';
	assert.match(lead, /white-space: pre-line/, '.lead shows line breaks');
	assert.doesNotMatch(lead, /line-clamp|overflow: hidden/, '.lead is not clamped');
});
