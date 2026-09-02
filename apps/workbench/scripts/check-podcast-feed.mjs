import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const episodeId = '2026-08-30-workbench-podcast-foundation';
const draftId = `2026-09-03-draft-podcast-fixture-${process.pid}-${crypto.randomUUID().replaceAll('-', '')}`;
const draftSource = resolve('src', 'content', 'podcast', `${draftId}.md`);
const outputRoot = resolve('dist');
const feedPath = resolve(outputRoot, 'podcast', 'feed.xml');
const indexPath = resolve(outputRoot, 'podcast', 'index.html');
const episodePath = resolve(outputRoot, 'podcast', episodeId, 'index.html');
const draftEpisodePath = resolve(outputRoot, 'podcast', draftId, 'index.html');
const artworkPath = resolve(outputRoot, 'podcast', 'artwork.png');

writeFileSync(draftSource, `---
title: Draft Podcast Fixture
description: This draft episode must not reach production output.
draft: true
pubDate: 2026-09-03T00:00:00.000Z
duration: 01:00
audio:
  url: https://media.formforth.com/podcast/draft-podcast-fixture.mp3
  bytes: 1024
---
`, { flag: 'wx' });

let validationError;
try {
	execFileSync('pnpm', ['build'], { stdio: 'inherit' });
} catch (error) {
	validationError = error;
} finally {
	rmSync(draftSource, { force: true });
	assert.equal(existsSync(draftSource), false, `Draft podcast fixture cleanup failed: ${draftSource}`);
}

if (validationError) throw validationError;

assert.equal(existsSync(indexPath), true, `Podcast index must be generated: ${indexPath}`);
assert.equal(existsSync(episodePath), true, `Podcast episode page must be generated: ${episodePath}`);
assert.equal(existsSync(feedPath), true, `Podcast feed must be generated: ${feedPath}`);
assert.equal(existsSync(artworkPath), true, `Podcast artwork must be generated: ${artworkPath}`);
assert.equal(existsSync(draftEpisodePath), false, `Production build emitted draft podcast route: ${draftEpisodePath}`);

const indexHtml = readFileSync(indexPath, 'utf8');
assert.match(indexHtml, /Workbench Podcast/);
assert.match(indexHtml, new RegExp(`/podcast/${episodeId}/`));
assert.doesNotMatch(indexHtml, new RegExp(draftId));
assert.match(indexHtml, /Podcast RSS feed/);

const episodeHtml = readFileSync(episodePath, 'utf8');
assert.match(episodeHtml, /<audio[^>]+controls/);
assert.match(episodeHtml, /https:\/\/media\.formforth\.com\/podcast\/2026-08-30-workbench-podcast-foundation\.mp3/);
assert.match(episodeHtml, /Canonical episode URL/);

const feed = readFileSync(feedPath, 'utf8');
assert.match(feed, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
assert.match(feed, /<rss version="2\.0"[^>]+xmlns:itunes="http:\/\/www\.itunes\.com\/dtds\/podcast-1\.0\.dtd"/);
assert.match(feed, /<atom:link href="https:\/\/workbench\.formforth\.com\/podcast\/feed\.xml" rel="self" type="application\/rss\+xml" \/>/);
assert.match(feed, /<itunes:image href="https:\/\/workbench\.formforth\.com\/podcast\/artwork\.png" \/>/);
assert.match(feed, /<itunes:type>episodic<\/itunes:type>/);
assert.match(feed, /<itunes:explicit>false<\/itunes:explicit>/);
assert.match(feed, new RegExp(`<link>https://workbench\\.formforth\\.com/podcast/${episodeId}/</link>`));
assert.doesNotMatch(feed, new RegExp(draftId));
assert.match(feed, /<guid isPermaLink="true">https:\/\/workbench\.formforth\.com\/podcast\/2026-08-30-workbench-podcast-foundation\/<\/guid>/);
assert.match(feed, /<pubDate>Sun, 30 Aug 2026 09:00:00 GMT<\/pubDate>/);
assert.match(feed, /<enclosure url="https:\/\/media\.formforth\.com\/podcast\/2026-08-30-workbench-podcast-foundation\.mp3" length="3565158" type="audio\/mpeg" \/>/);
assert.match(feed, /<itunes:duration>03:42<\/itunes:duration>/);

const artwork = readFileSync(artworkPath);
assert.deepEqual([...artwork.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], 'Podcast artwork must be a PNG');
assert.equal(artwork.readUInt32BE(16), 1400, 'Podcast artwork width must be 1400px');
assert.equal(artwork.readUInt32BE(20), 1400, 'Podcast artwork height must be 1400px');
assert.ok(artwork.length > 1024, 'Podcast artwork must not be empty');

console.log('Podcast pages, RSS feed, enclosure metadata, and 1400x1400 artwork are generated.');
