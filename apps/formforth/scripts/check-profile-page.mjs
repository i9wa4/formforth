import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const html = readFileSync(join('dist', 'daikimawatari', 'index.html'), 'utf8');
const rootHtml = readFileSync(join('dist', 'index.html'), 'utf8');
const title = 'Daiki Mawatari';
const description =
	'Daiki Mawatari の公開プロフィール。FormForth の個人向け公開面です。';
const canonicalUrl = 'https://formforth.com/daikimawatari/';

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
		`<a\\b(?=[^>]*\\bhref="${escapeRegExp(href)}")(?=[^>]*\\brel="me")[^>]*>\\s*${escapeRegExp(text)}\\s*</a>`,
	);
	assert.match(html, expression);
};

assert.match(html, /<html\b[^>]*\blang="ja"/);
assert.equal(html.includes(`<title>${title}</title>`), true);
expectMeta('name', 'description', description);
assert.equal(html.includes('href="/daikimawatari/favicon.svg"'), true);
assert.equal(existsSync(join('dist', 'daikimawatari', 'favicon.svg')), true);
assert.equal(rootHtml.includes('href="/daikimawatari/"'), true);
assert.equal(html.includes(`<link rel="canonical" href="${canonicalUrl}"`), true);
assert.equal(html.includes('aria-labelledby="profile-title"'), true);
expectMeta('property', 'og:type', 'website');
expectMeta('property', 'og:title', title);
expectMeta('property', 'og:description', description);
expectMeta('property', 'og:url', canonicalUrl);
expectProfileLink({ href: 'https://github.com/i9wa4', text: 'GitHub' });
expectProfileLink({ href: 'https://zenn.dev/i9wa4', text: 'Zenn' });
assert.equal(html.includes('href="/resume/'), false);
assert.equal(html.includes('href="/slides/'), false);
assert.match(
	html,
	/\.lede[^{]*\{[^}]*color:var\(--muted\)/,
	'Expected emitted .lede CSS to consume var(--muted)',
);
assert.ok(
	contrastRatio(
		extractRootCustomProperty('--muted'),
		extractRootCustomProperty('--background'),
	) >= 4.5,
	`Light-mode lede contrast must be at least 4.5:1; got ${contrastRatio(extractRootCustomProperty('--muted'), extractRootCustomProperty('--background')).toFixed(3)}:1`,
);
