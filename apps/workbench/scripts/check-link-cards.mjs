import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { once } from 'node:events';
import { resolve } from 'node:path';
import {
	fetchLinkMetadata,
	default as linkCards,
	parseLinkMetadata,
	renderLinkCard,
	renderOrdinaryLink,
	standaloneParagraphUrl,
} from '../src/content/link-cards.mjs';

assert.equal(
	standaloneParagraphUrl({ type: 'paragraph', children: [{ type: 'text', value: 'https://example.test/post' }] }),
	'https://example.test/post',
);
assert.equal(
	standaloneParagraphUrl({
		type: 'paragraph',
		children: [{ type: 'link', url: 'https://example.test/post', children: [{ type: 'text', value: 'https://example.test/post' }] }],
	}),
	'https://example.test/post',
);
assert.equal(
	standaloneParagraphUrl({
		type: 'paragraph',
		children: [{ type: 'link', url: 'https://example.test/post', children: [{ type: 'text', value: 'read more' }] }],
	}),
	undefined,
);

assert.deepEqual(
	parseLinkMetadata(
		`<title>Fallback title</title><meta property="og:title" content="OG title"><meta name="description" content="Description"><meta property="og:image" content="/image.png">`,
		'https://example.test/posts/one',
	),
	{
		title: 'OG title',
		description: 'Description',
		image: 'https://example.test/image.png',
	},
);

assert.match(renderLinkCard('https://www.example.test/post', { title: '<Title>', description: 'A & B' }), /example\.test/);
assert.match(renderLinkCard('https://www.example.test/post', { title: '<Title>', description: 'A & B' }), /&lt;Title&gt;/);
assert.match(renderLinkCard('https://www.example.test/post', { title: '<Title>', description: 'A & B' }), /A &amp; B/);
assert.equal(renderOrdinaryLink('https://example.test/fallback'), '<p><a href="https://example.test/fallback">https://example.test/fallback</a></p>');

const server = createServer((request, response) => {
	if (request.url === '/metadata') {
		response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
		response.end('<meta property="og:title" content="Fetched title"><meta property="og:description" content="Fetched description">');
		return;
	}
	response.writeHead(500);
	response.end('error');
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const { port } = server.address();
try {
	assert.deepEqual(await fetchLinkMetadata(`http://127.0.0.1:${port}/metadata`), {
		title: 'Fetched title',
		description: 'Fetched description',
		image: undefined,
	});
	assert.deepEqual(await fetchLinkMetadata(`http://127.0.0.1:${port}/failure`), {});
} finally {
	server.close();
	await once(server, 'close');
}

const successfulTree = {
	type: 'root',
	children: [{ type: 'paragraph', children: [{ type: 'text', value: 'https://example.test/standalone' }] }],
};
await linkCards({
	fetcher: async () =>
		new Response('<meta property="og:title" content="Build-time title">', {
			headers: { 'content-type': 'text/html' },
		}),
})()(successfulTree);
assert.match(successfulTree.children[0].value, /class="external-link-card"/);
assert.match(successfulTree.children[0].value, /Build-time title/);

const fallbackTree = {
	type: 'root',
	children: [{ type: 'paragraph', children: [{ type: 'text', value: 'https://example.test/fallback' }] }],
};
await linkCards({
	fetcher: async () => new Response('server error', { status: 500 }),
})()(fallbackTree);
assert.equal(fallbackTree.children[0].value, '<p><a href="https://example.test/fallback">https://example.test/fallback</a></p>');

const fixturePath = resolve('src/content/articles/2026-09-01-link-card-fixture.md');
writeFileSync(
	fixturePath,
	`---
title: "Link card fixture"
description: "A temporary fixture for checking build-time link-card output."
---

<https://example.com/workbench-reference>

This ordinary inline link stays inline: <https://example.com/inline-reference>.
`,
);

try {
	execFileSync('pnpm', ['build'], { stdio: 'inherit' });

	const html = readFileSync(resolve('dist/articles/2026-09-01-link-card-fixture/index.html'), 'utf8');
	assert.match(html, /href="https:\/\/example\.com\/workbench-reference"/);
	assert.match(html, /This ordinary inline link stays inline/);
	assert.doesNotMatch(html, /<script\b/);
} finally {
	unlinkSync(fixturePath);
}

console.log('Link cards render standalone article URLs as static semantic cards, escape metadata, fetch build-time metadata, fall back to ordinary links, and preserve inline links.');
