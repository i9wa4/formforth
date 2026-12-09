import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { parseSite, site, tagDescription } from '../src/lib/site.mjs';

const text = readFileSync('src/site.yaml', 'utf8');

test('the real file loads, with the values the pages show today', () => {
	assert.equal(site.name, 'Daiki Mawatari');
	assert.equal(site.origin, 'https://daikimawatari.formforth.com');
	assert.deepEqual(site.links.map((link) => link.id), ['github', 'linkedin', 'x']);
	assert.deepEqual(site.links.map((link) => link.icon), ['github', undefined, 'x']);
	assert.equal(site.links[1].image.light, '/brand/linkedin/InBug-Black.png');
	assert.equal(site.links[1].image.dark, '/brand/linkedin/InBug-White.png');
	assert.equal(site.profile.rss.icon, 'rss');
	assert.deepEqual([site.language.ja.name, site.language.en.name], ['日本語', 'English']);
	assert.deepEqual(site.feeds.feedTags, ['genda']);
	assert.equal(site.ui.en.sections.articles.title, 'Articles');
	// The titles and the empty message of the lists are English on the Japanese pages too.
	assert.deepEqual(site.ui.ja.sections, site.ui.en.sections);
	assert.equal(site.ui.ja.empty, site.ui.en.empty);
	assert.equal(site.descriptions.articles, 'Articles by Daiki Mawatari.');
	assert.equal(site.descriptions.tags, 'Tags of the articles and slides by Daiki Mawatari.');
	assert.equal(tagDescription('genda'), 'Articles and slides tagged genda.');
	assert.ok(Number.isInteger(site.latestCount) && site.latestCount >= 1);
});

test('a missing or empty required value fails with the key named', () => {
	assert.throws(() => parseSite(text.replace(/^name: .*$/m, 'name: ""')), /name must be a non-empty string/);
	assert.throws(() => parseSite(text.replace(/^origin: .*$/m, 'origin: https://x.example/')), /origin must be https/);
	assert.throws(() => parseSite(text.replace('short: en,', 'short: "",')), /language\.en\.short/);
	assert.throws(() => parseSite(text.replace('empty: Coming soon.', 'empty: ""')), /ui\.ja\.empty/);
	assert.throws(() => parseSite(text.replace('feedTags: [genda]', 'feedTags: genda')), /feeds\.feedTags/);
	assert.throws(() => parseSite(text.replace('tag: Articles and slides tagged {tag}.', 'tag: Tagged')), /must contain \{tag\}/);
	assert.throws(() => parseSite(text.replace('slides: Slides by Daiki Mawatari.', 'slides: ""')), /descriptions\.slides/);
	assert.throws(() => parseSite('- a\n- b'), /top level must be a mapping/);
});

test('a profile link needs an icon of src/lib/icons.mjs or a local image', () => {
	assert.throws(() => parseSite(text.replace('icon: github }', 'icon: nope }')), /links\[0\]\.icon/);
	assert.throws(() => parseSite(text.replace('icon: github }', 'icon: github, image: { light: /a.png, dark: /b.png, width: 1, height: 1 } }')), /exactly one of icon and image/);
	assert.throws(() => parseSite(text.replace('icon: github }', '}')), /exactly one of icon and image/);
	assert.throws(() => parseSite(text.replace('dark: /brand/linkedin/InBug-White.png', 'dark: https://x.example/w.png')), /image\.dark/);
	assert.throws(() => parseSite(text.replace('width: 840', 'width: wide')), /image\.width/);
	assert.throws(() => parseSite(text.replace('rss: { label: RSS, icon: rss }', 'rss: { label: RSS, icon: nope }')), /profile\.rss\.icon/);
});

test('the Latest count must be a whole number of at least 1', () => {
	assert.throws(() => parseSite(text.replace(/^latestCount: .*$/m, 'latestCount: 0')), /latestCount/);
	assert.throws(() => parseSite(text.replace(/^latestCount: .*$/m, 'latestCount: three')), /latestCount/);
});
