import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import * as yaml from 'js-yaml';
import { site } from '../src/lib/site.mjs';
import { icons } from '../src/lib/icons.mjs';
import { topDescription } from '../src/lib/site-description.mjs';
import { contentFile, contentNames } from '../src/lib/content-files.mjs';

// The English top is the page this contract was written for; the Japanese top and the entry page follow below.
const html = readFileSync(join('dist', 'en', 'index.html'), 'utf8');
const title = 'Daiki Mawatari';
const description = topDescription;
const canonicalUrl = 'https://daikimawatari.formforth.com/en/';

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const extractRootCustomProperty = (propertyName) => {
	const rootRule = /:root\{(?<body>[^}]*)\}/.exec(html);
	assert.notEqual(rootRule, null, 'Expected an emitted :root CSS rule');

	const property = new RegExp(
		`${escapeRegExp(propertyName)}:(#[\\da-f]{6})`,
		'i',
	).exec(rootRule.groups.body);
	assert.notEqual(
		property,
		null,
		`Expected emitted ${propertyName} custom property`,
	);

	return property[1];
};

const hexToRgb = (hex) => {
	const match = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex);
	assert.notEqual(match, null, `Invalid hex color: ${hex}`);

	return match.slice(1).map((channel) => Number.parseInt(channel, 16) / 255);
};

const linearize = (channel) =>
	channel <= 0.03928
		? channel / 12.92
		: ((channel + 0.055) / 1.055) ** 2.4;

const relativeLuminance = (hex) => {
	const [red, green, blue] = hexToRgb(hex).map(linearize);
	return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

const contrastRatio = (foreground, background) => {
	const foregroundLuminance = relativeLuminance(foreground);
	const backgroundLuminance = relativeLuminance(background);
	const lighter = Math.max(foregroundLuminance, backgroundLuminance);
	const darker = Math.min(foregroundLuminance, backgroundLuminance);
	return (lighter + 0.05) / (darker + 0.05);
};

const expectMeta = (attribute, name, content) => {
	const expression = new RegExp(
		`<meta\\b(?=[^>]*\\b${attribute}="${escapeRegExp(name)}")(?=[^>]*\\bcontent="${escapeRegExp(content)}")[^>]*>`,
	);
	assert.match(html, expression);
};

const expectProfileLink = ({ href, text }) => {
	const expression = new RegExp(
		`<a\\b(?=[^>]*\\bhref="${escapeRegExp(href)}")(?=[^>]*\\brel="me")(?=[^>]*\\baria-label="${escapeRegExp(text)}")[^>]*>`,
	);
	assert.match(html, expression);
};

assert.match(html, /<html\b[^>]*\blang="en"/);
assert.equal(html.includes(`<title>${title}</title>`), true);
assert.match(html, /<h1\b[^>]*>Daiki Mawatari<\/h1>/);
// The bar's Articles, Slides and Resume links (in that order, checked in check-switcher.mjs) and the language link, then the top's own
// GitHub, LinkedIn, X and RSS links (the home link on the home page is plain text).
// The Latest block (checked below) is left out of this count.
const latestOf = (page) => /<section\b[^>]*\bclass="latest"[\s\S]*?<\/section>/.exec(page)?.[0] ?? '';
assert.equal(((html.replace(latestOf(html), '')).match(/<a\b/g) ?? []).length, 8);
assert.match(html, /<a\b(?=[^>]*\bhref="\/en\/rss\.xml")(?=[^>]*\baria-label="RSS")[^>]*>/);
expectMeta('name', 'description', description);
// The RSS autodiscovery link the other pages have: exactly one, with the feed's title and path.
assert.equal((html.match(/<link\b[^>]*\btype="application\/rss\+xml"[^>]*>/g) ?? []).length, 1);
assert.match(html, /<link\b(?=[^>]*\brel="alternate")(?=[^>]*\btitle="Daiki Mawatari RSS")(?=[^>]*\bhref="\/en\/rss\.xml")[^>]*>/);
assert.equal(html.includes('rel="icon"'), false);
assert.equal(html.includes('aria-labelledby="profile-title"'), true);
expectMeta('property', 'og:type', 'website');
expectMeta('property', 'og:title', title);
expectMeta('property', 'og:description', description);
expectMeta('name', 'twitter:description', description);
expectMeta('property', 'og:url', canonicalUrl);
expectProfileLink({ href: 'https://github.com/i9wa4', text: 'GitHub' });
expectProfileLink({ href: 'https://x.com/i9wa4_', text: 'X' });
expectProfileLink({ href: 'https://www.linkedin.com/in/daikimawatari/', text: 'LinkedIn' });
assert.equal(html.includes('FormForth'), false);
assert.equal(html.includes('Zenn'), false);
// The language switch reads "ja / en"; the native name is hidden text, so the accessible name keeps the visible code.
assert.match(html, /<a\b[^>]*href="\/ja\/"[^>]*>ja<span class="sr"[^>]*> \(<span lang="ja"[^>]*>日本語<\/span>\)<\/span><\/a>/);
assert.match(html, /<b\b[^>]*aria-current="true"[^>]*>en<span class="sr"[^>]*> \(<span lang="en"[^>]*>English<\/span>\)<\/span><\/b>/);
// The two language tops are real twins: hreflang for both and x-default (the English top).
assert.match(html, /<link rel="alternate" hreflang="ja" href="https:\/\/daikimawatari\.formforth\.com\/ja\/">/);
assert.match(html, /<link rel="alternate" hreflang="en" href="https:\/\/daikimawatari\.formforth\.com\/en\/">/);
assert.match(html, /<link rel="alternate" hreflang="x-default" href="https:\/\/daikimawatari\.formforth\.com\/en\/">/);
assert.match(html, /<ul\b[^>]*aria-label="Profile"/);
assert.match(html, /<a\b[^>]*href="\/en\/resume\/"[^>]*>Resume<\/a>/);
assert.match(html, /<a\b[^>]*href="\/en\/articles\/"[^>]*>Articles<\/a>/);
assert.match(html, /<a\b[^>]*href="\/en\/slides\/"[^>]*>Slides<\/a>/);
assert.equal(html.includes('href="/ja/slides/2023-12-16-sapporo-vim/"'), false);
assert.doesNotMatch(html, /<section\b[^>]*aria-labelledby="articles-title"/);
assert.equal((html.match(/href="\/ja\/articles\/2024-[^\"]+\/"/g) ?? []).length, 0);
// Only the Latest block has dates (checked below).
assert.equal((html.match(/<time\b[^>]*datetime=/g) ?? []).length, (latestOf(html).match(/<time\b/g) ?? []).length);
assert.ok(
	contrastRatio(
		extractRootCustomProperty('--foreground'),
		extractRootCustomProperty('--background'),
	) >= 4.5,
	`Light-mode text contrast must be at least 4.5:1; got ${contrastRatio(extractRootCustomProperty('--foreground'), extractRootCustomProperty('--background')).toFixed(3)}:1`,
);

// The Japanese top: the same page in Japanese, its own canonical URL and feed, the Japanese labels.
const jaTop = readFileSync(join('dist', 'ja', 'index.html'), 'utf8');
assert.match(jaTop, /<html\b[^>]*\blang="ja"/);
assert.ok(jaTop.includes(`<title>${title}</title>`));
assert.match(jaTop, /<link rel="canonical" href="https:\/\/daikimawatari\.formforth\.com\/ja\/"/);
assert.match(jaTop, /<link\b(?=[^>]*\brel="alternate")(?=[^>]*\btitle="Daiki Mawatari RSS")(?=[^>]*\bhref="\/ja\/rss\.xml")[^>]*>/);
assert.match(jaTop, /<b\b[^>]*aria-current="true"[^>]*>ja<span class="sr"[^>]*> \(<span lang="ja"[^>]*>日本語<\/span>\)<\/span><\/b>/);
assert.match(jaTop, /<a\b[^>]*href="\/en\/"[^>]*>en<span class="sr"[^>]*> \(<span lang="en"[^>]*>English<\/span>\)<\/span><\/a>/);
// The tops are the same page: the intro (name, description, profile links) is identical in both languages apart from the feed path.
// The intro: from <main> to the end of the profile list (anything below it, such as a list of latest items, may differ).
const mainOf = (page) => /<main\b[\s\S]*?<\/ul>/.exec(page)[0];
assert.equal(mainOf(jaTop).replaceAll('/ja/', '/en/'), mainOf(html).replaceAll('/ja/', '/en/'), 'the two tops share one intro');
// A profile link is its icon alone (an inline SVG, hidden from assistive technology); its accessible name is its aria-label.
const profileItems = (page) => [...mainOf(page).matchAll(/<li\b[^>]*><a\b([^>]*)>([\s\S]*?)<\/a><\/li>/g)].map((m) => ({ href: /\bhref="([^"]+)"/.exec(m[1])[1], name: /\baria-label="([^"]*)"/.exec(m[1])?.[1], inner: m[2] }));
const profileOf = (page) => profileItems(page).map(({ href, name }) => `${name} ${href}`);
for (const [lang, page] of [['ja', jaTop], ['en', html]]) {
	assert.deepEqual(profileOf(page), ['GitHub https://github.com/i9wa4', 'LinkedIn https://www.linkedin.com/in/daikimawatari/', 'X https://x.com/i9wa4_', `RSS /${lang}/rss.xml`], `${lang} top: profile links and feed`);
	// Each link has its icon, and no visible word (the accessible name is the aria-label checked above). An icon link has one inline SVG with the path of
	// its own icon, aria-hidden. An image link (LinkedIn's own logo) has no SVG: a picture with a local dark-theme source and a local img with alt="" of
	// the pixel size site.yaml gives, both files byte for byte the ones in public/.
	const shown = [...site.links, { icon: site.profile.rss.icon }];
	for (const [i, { inner }] of profileItems(page).entries()) {
		const { icon, image } = shown[i];
		if (image) {
			assert.equal((inner.match(/<svg\b/g) ?? []).length, 0, `${lang} top: profile link ${i} is an image, not an SVG`);
			assert.match(inner, new RegExp(`^\\s*<picture\\b[^>]*>\\s*<source\\b(?=[^>]*\\bmedia="\\(prefers-color-scheme: dark\\)")(?=[^>]*\\bsrcset="${escapeRegExp(image.dark)}")[^>]*>\\s*<img\\b(?=[^>]*\\bsrc="${escapeRegExp(image.light)}")(?=[^>]*\\balt="")[^>]*>\\s*</picture>\\s*$`), `${lang} top: profile link ${i} is its picture, light source and dark source, alt=""`);
			for (const file of [image.light, image.dark]) assert.deepEqual(readFileSync(join('dist', file)), readFileSync(join('public', file)), `${lang} top: ${file} is the file in public/`);
		} else {
			assert.equal((inner.match(/<svg\b/g) ?? []).length, 1, `${lang} top: profile link ${i} has one icon`);
			assert.match(inner, /<svg\b(?=[^>]*\baria-hidden="true")(?=[^>]*\bviewBox="0 0 24 24")[^>]*>/, `${lang} top: profile link ${i} icon is aria-hidden`);
			assert.ok(inner.includes(`<path d="${icons[icon]}"`), `${lang} top: profile link ${i} shows the ${icon} icon`);
			assert.equal(inner.replace(/<svg\b[\s\S]*?<\/svg>/, '').trim(), '', `${lang} top: profile link ${i} shows no word`);
		}
	}
}
// The Latest block on each language top: up to the Latest count (latestCount in src/site.yaml) of the newest items of that language, articles and slides together, newest first, each with
// its type. The block has no "All ..." links.
for (const [lang, page] of [['ja', jaTop], ['en', html]]) {
	const block = latestOf(page);
	assert.match(block, /<h2\b[^>]*>Latest<\/h2>/, `${lang} top: Latest heading`);
	const rows = block.split('<li').slice(1);
	// The Latest count of rows, or every item when the language has fewer; the count comes from the two lists.
	const listPages = ['articles', 'slides'].map((section) => join('dist', lang, section, 'index.html'));
	if (listPages.every((file) => existsSync(file))) {
		const listed = listPages.reduce((sum, file) => sum + (readFileSync(file, 'utf8').match(/<time\b/g) ?? []).length, 0);
		assert.equal(rows.length, Math.min(site.latestCount, listed), `${lang} top: the latest rows`);
	} else assert.ok(rows.length >= 1 && rows.length <= site.latestCount, `${lang} top: up to the Latest count of rows`);
	const dates = rows.map((row) => /<time datetime="([^"]+)"/.exec(row)[1]);
	assert.deepEqual([...dates].sort().reverse(), dates, `${lang} top: newest first`);
	const kinds = rows.map((row) => />(Article|Slide)<\/span>/.exec(row)?.[1]);
	assert.ok(kinds.every(Boolean), `${lang} top: every row carries its type`);
	for (const row of rows) assert.match(/<a\b[^>]*\bclass="title"[^>]*\bhref="([^"]+)"/.exec(row)?.[1] ?? '', new RegExp(`^/${lang}/(articles|slides)/`), `${lang} top: a row links to its own language`);
	// The block ends with its rows: the bar already links to the two lists, and the tag list is reached from the lists, so there are no "All ..." links.
	assert.equal(/>All (articles|slides|tags)</.test(page), false, `${lang} top: no All articles, All slides or All tags link`);
	assert.deepEqual([...block.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map((m) => m[1]).filter((href) => !new RegExp(`^/${lang}/(articles|slides)/.+/$|^/${lang}/tags/.+/$`).test(href)), [], `${lang} top: the Latest block links only to its rows and their tags`);
}
// The entry page: the name and the two languages, no language switch, no feed link.
const entry = readFileSync(join('dist', 'index.html'), 'utf8');
assert.ok(entry.includes(`<title>${title}</title>`));
assert.match(entry, /<link rel="canonical" href="https:\/\/daikimawatari\.formforth\.com\/"/);
assert.match(entry, /<a\b[^>]*href="\/ja\/"[^>]*>日本語<\/a>/);
assert.match(entry, /<a\b[^>]*href="\/en\/"[^>]*>English<\/a>/);
assert.equal(entry.includes('class="langbar'), false, 'The entry page has no language switch');
assert.equal(entry.includes('rel="alternate"'), false, 'The entry page has no feed or hreflang link');

// Draft article entries must not create public routes, links, or feed items.
const articleIndexHtml = readFileSync(join('dist', 'ja', 'articles', 'index.html'), 'utf8');
// A list row: the title link, then a muted line with the date (and the tags, each a link to its tag page).
const rowOf = (path, date) => new RegExp(`<a\\b[^>]*href="${path.replaceAll('/', '\\/')}"[^>]*>[^<]*<\\/a>\\s*<p class="meta"[^>]*>\\s*<time[^>]*>${date}<\\/time>`);
assert.match(articleIndexHtml, rowOf('/ja/articles/2024-06-28-systemd-user/', '2024-06-28'));
assert.match(articleIndexHtml, rowOf('/ja/articles/2024-01-01-init/', '2024-01-01'));
assert.match(articleIndexHtml, /Tags: <a\b[^>]*href="\/ja\/tags\/diary\/"[^>]*>diary<\/a>/, 'the list shows the tags of a row as links');
const slideIndexPath = join('dist', 'ja', 'slides', 'index.html');
// Draft-exclusion fixtures omit the unrelated slide index.
if (existsSync(slideIndexPath)) {
	assert.match(readFileSync(slideIndexPath, 'utf8'), rowOf('/ja/slides/2023-12-16-sapporo-vim/', '2023-12-16'));
}
const initialPostPath = join('dist', 'ja', 'articles', '2024-01-01-init', 'index.html');
// Draft-exclusion fixtures omit unrelated published detail pages.
if (existsSync(initialPostPath)) {
	assert.match(readFileSync(initialPostPath, 'utf8'), /Tags: <a href="\/ja\/tags\/diary\/"[^>]*>diary<\/a><\/p>/);
	assert.match(readFileSync(initialPostPath, 'utf8'), />2024-01-01<\/time>/);
}
const rssXml = ['ja', 'en'].map((lang) => readFileSync(join('dist', lang, 'rss.xml'), 'utf8')).join('\n');
const draftArticleSlugs = contentNames('articles')
	.filter((file) => file.endsWith('.md'))
	.map((file) => {
		const content = readFileSync(contentFile('articles', file), 'utf8');
		const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(content);
		assert.notEqual(frontmatter, null, `Missing frontmatter: ${file}`);
		const metadata = yaml.load(frontmatter[1]);
		assert.ok(metadata && typeof metadata === 'object' && !Array.isArray(metadata), `Invalid article frontmatter: ${file}`);
		assert.equal(Object.hasOwn(metadata, 'slug'), false, `Custom article slug is unsupported by draft guard: ${file}`);
		const path = file.slice(0, -3).replaceAll('\\', '/');
		assert.match(path, /^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*(?:\/[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*)*$/, `Unsupported article filename for draft guard: ${file}`);
		// Astro's glob loader lowercases each supported path segment and drops /index.
		const slug = path.toLowerCase().replace(/\/index$/, '');
		const published = metadata.draft === false;
		return published ? null : slug;
	})
	.filter((slug) => slug !== null);
// Published articles with `listed: false`: built at their URL (with noindex) but in no list, tag page, Latest, feed or language switcher.
const unlistedArticleSlugs = contentNames('articles')
	.filter((file) => file.endsWith('.md'))
	.filter((file) => {
		const metadata = yaml.load(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(readFileSync(contentFile('articles', file), 'utf8'))?.[1] ?? '');
		return metadata?.draft === false && metadata.listed === false;
	})
	.map((file) => file.slice(0, -3).replaceAll('\\', '/').toLowerCase().replace(/\/index$/, ''));

for (const slug of unlistedArticleSlugs) {
	const [lang, ...name] = slug.split('/');
	const articleUrl = `/${lang}/articles/${name.join('/')}/`;
	const detailFile = join('dist', lang, 'articles', ...name, 'index.html');
	assert.equal(existsSync(detailFile), true, `Unlisted article has no page at its URL: ${articleUrl}`);
	assert.match(readFileSync(detailFile, 'utf8'), /<meta name="robots" content="noindex"/, `Unlisted article must carry noindex: ${articleUrl}`);
	const everywhere = [
		['the list', articleIndexHtml],
		['Latest', readFileSync(join('dist', lang, 'index.html'), 'utf8')],
		['RSS', rssXml],
		...(existsSync(join('dist', lang, 'tags')) ? readdirSync(join('dist', lang, 'tags'), { recursive: true }) : []).map(String).filter((file) => file.endsWith('index.html') || file.endsWith('rss.xml')).map((file) => [`tag file ${file}`, readFileSync(join('dist', lang, 'tags', file), 'utf8')]),
	];
	// Tag pages come from listed pages only, so every tag link on the unlisted page must point at a tag page that was built.
	for (const [, tagUrl] of readFileSync(detailFile, 'utf8').matchAll(/<a\b[^>]*\bhref="(\/(?:ja|en)\/tags\/[^"/]+\/)"/g)) {
		assert.equal(existsSync(join('dist', ...tagUrl.split('/').filter(Boolean), 'index.html')), true, `Unlisted article links to a tag page that is not built: ${tagUrl}`);
	}
	for (const [where, text] of everywhere) {
		assert.equal(text.includes(articleUrl), false, `Unlisted article appears in ${where}: ${articleUrl}`);
	}
}

for (const slug of draftArticleSlugs) {
	const [lang, ...name] = slug.split('/');
	const articleUrl = `/${lang}/articles/${name.join('/')}/`;
	assert.equal(
		existsSync(join('dist', lang, 'articles', ...name, 'index.html')),
		false,
		`Draft article has a detail page: ${articleUrl}`,
	);
	assert.equal(
		articleIndexHtml.includes(`href="${articleUrl}"`),
		false,
		`Draft article is linked from the index: ${articleUrl}`,
	);
	assert.equal(
		rssXml.includes(`https://daikimawatari.formforth.com${articleUrl}`),
		false,
		`Draft article appears in RSS: ${articleUrl}`,
	);
}

// Resume pages live at /ja/resume/ and /en/resume/. The two indexes are indexable; every company page under
// /ja/resume/ carries noindex (D11). Draft-exclusion fixtures omit the resume pages.
if (existsSync(join('dist', 'ja', 'resume', 'index.html'))) {
	const robotsOf = (path) => /<meta name="robots" content="([^"]*)"/.exec(readFileSync(join('dist', ...path.split('/'), 'index.html'), 'utf8'))?.[1];
	assert.equal(robotsOf('ja/resume'), undefined, 'The Japanese resume index must be indexable');
	assert.equal(robotsOf('en/resume'), undefined, 'The English resume index must be indexable');
	const companies = readdirSync(join('dist', 'ja', 'resume'), { withFileTypes: true }).filter((item) => item.isDirectory()).map((item) => item.name);
	assert.equal(companies.length, 6, `Expected 6 company pages, found ${companies.length}`);
	for (const name of companies) assert.equal(robotsOf(`ja/resume/${name}`), 'noindex', `Company page must carry noindex: /ja/resume/${name}/`);
}

// Every page that is not content (the entry, the tops, the lists) has an English description, also on the Japanese pages (the titles
// and labels stay Japanese); the text comes from src/site.yaml, except the two resume indexes, which carry the same line in their front
// matter. None names an employer, a date or a job title, so none goes stale on a job change. Draft-exclusion fixtures omit most pages.
const metaOf = (file, attribute, name) => new RegExp(`<meta\\b(?=[^>]*\\b${attribute}="${name}")[^>]*\\bcontent="([^"]*)"`).exec(readFileSync(file, 'utf8'))?.[1];
const expectedDescriptions = [
	['index.html', topDescription], ['ja/index.html', topDescription], ['en/index.html', topDescription],
	['ja/articles/index.html', 'Articles by Daiki Mawatari.'], ['en/articles/index.html', 'Articles by Daiki Mawatari.'],
	['ja/slides/index.html', 'Slides by Daiki Mawatari.'], ['en/slides/index.html', 'Slides by Daiki Mawatari.'],
	['ja/tags/index.html', 'Tags of the articles and slides by Daiki Mawatari.'], ['en/tags/index.html', 'Tags of the articles and slides by Daiki Mawatari.'],
	['ja/resume/index.html', 'Resume of Daiki Mawatari.'], ['en/resume/index.html', 'Resume of Daiki Mawatari.'],
];
for (const [file, expected] of expectedDescriptions) {
	if (!existsSync(join('dist', file))) continue;
	for (const [attribute, name] of [['name', 'description'], ['property', 'og:description']]) {
		const found = metaOf(join('dist', file), attribute, name);
		assert.equal(found, expected, `${file}: ${name} of a non-content page`);
		// Read from the built page, not from the expectation: no Japanese in any of them.
		assert.doesNotMatch(found, /[\u3000-\u9fff]/, `${file}: no Japanese in a non-content description`);
	}
}

// The tag lists, /ja/tags/ and /en/tags/ (the parent of the tag pages): every tag of the language, linked to its tag page, with its item count
// (articles and slides together), A to Z by tag name (case-insensitive, code-point order); the two lists are twins; there is no card; the
// two list pages carry an "All tags" link above their rows. Draft-exclusion fixtures omit most pages.
for (const lang of ['ja', 'en']) {
	const file = join('dist', lang, 'tags', 'index.html');
	if (!existsSync(file)) continue;
	const page = readFileSync(file, 'utf8');
	const heading = 'Tags'; // English on both languages' pages
	assert.match(page, new RegExp(`<html\\b[^>]*\\blang="${lang}"`), `/${lang}/tags/: language`);
	assert.ok(page.includes(`<title>${heading} | Daiki Mawatari</title>`), `/${lang}/tags/: title`);
	assert.match(page, new RegExp(`<h1\\b[^>]*>${heading}</h1>`), `/${lang}/tags/: heading`);
	assert.match(page, new RegExp(`<link rel="canonical" href="https://daikimawatari\\.formforth\\.com/${lang}/tags/"`), `/${lang}/tags/: canonical`);
	const otherLang = lang === 'ja' ? 'en' : 'ja';
	assert.match(page, new RegExp(`<link rel="alternate" hreflang="${otherLang}" href="https://daikimawatari\\.formforth\\.com/${otherLang}/tags/">`), `/${lang}/tags/: hreflang twin`);
	assert.equal(page.includes('property="og:image"'), false, `/${lang}/tags/: no card`);
	const rows = [...page.matchAll(/<li\b[^>]*>\s*<a\b[^>]*\bclass="title"[^>]*\bhref="\/(ja|en)\/tags\/([^/"]+)\/"[^>]*>([^<]*)<\/a>\s*<p class="meta"[^>]*>([^<]*)<\/p>\s*<\/li>/g)].map((m) => ({ lang: m[1], tag: m[2], text: m[3], label: m[4] }));
	assert.ok(rows.length > 0, `/${lang}/tags/: tags are listed`);
	assert.ok(rows.every((row) => row.lang === lang && row.text === row.tag), `/${lang}/tags/: every row links to its own tag page with the tag as its text`);
	// The tags are exactly the tag pages of the language, and each count is the number of rows on that tag page.
	const tagDirs = readdirSync(join('dist', lang, 'tags'), { withFileTypes: true }).filter((item) => item.isDirectory()).map((item) => item.name).sort();
	assert.deepEqual(rows.map((row) => row.tag).sort(), tagDirs, `/${lang}/tags/: lists exactly the tag pages`);
	const counts = rows.map((row) => (readFileSync(join('dist', lang, 'tags', row.tag, 'index.html'), 'utf8').match(/<li\b[^>]*><time\b/g) ?? []).length);
	assert.deepEqual(rows.map((row) => row.label), counts.map((count) => `${count} ${count === 1 ? 'item' : 'items'}`), `/${lang}/tags/: the item counts`);
	const order = rows.map((row, i) => ({ tag: row.tag, count: counts[i] }));
	assert.deepEqual(order.map((row) => row.tag), [...order.map((row) => row.tag)].sort((a, b) => (a.toLowerCase() < b.toLowerCase() ? -1 : a.toLowerCase() > b.toLowerCase() ? 1 : 0)), `/${lang}/tags/: A to Z by tag name`);
	// The two list pages offer the tag list above their rows.
	for (const section of ['articles', 'slides']) {
		const listFile = join('dist', lang, section, 'index.html');
		if (!existsSync(listFile)) continue;
		const list = readFileSync(listFile, 'utf8');
		const link = list.search(new RegExp(`<a href="/${lang}/tags/"[^>]*>All tags</a>`));
		assert.ok(link >= 0 && link < list.search(/<a\b[^>]*\bclass="title"/), `/${lang}/${section}/: All tags link above the rows`);
	}
}
