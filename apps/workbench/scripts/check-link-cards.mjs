import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import {
	fetchLinkMetadata,
	default as linkCards,
	isPublicIp,
	parseLinkMetadata,
	renderLinkCard,
	renderOrdinaryLink,
	standaloneParagraphUrl,
	validatePublicUrl,
} from '../src/content/link-cards.mjs';

const publicResolver = async (hostname) => {
	if (hostname === 'public.example.test' || hostname === 'redirect.example.test') {
		return [{ address: '93.184.216.34', family: 4 }];
	}
	if (hostname === 'private.example.test') {
		return [{ address: '127.0.0.1', family: 4 }];
	}
	if (hostname === 'metadata.example.test') {
		return [{ address: '169.254.169.254', family: 4 }];
	}
	if (hostname === 'image-private.example.test') {
		return [{ address: '10.0.0.2', family: 4 }];
	}
	return [];
};

function buildFromCleanState(env) {
	rmSync(resolve('dist'), { force: true, recursive: true });
	rmSync(resolve('.astro'), { force: true, recursive: true });
	rmSync(resolve('node_modules/.astro'), { force: true, recursive: true });
	execFileSync('pnpm', ['build'], { env: { ...process.env, ...env }, stdio: 'inherit' });
}

assert.equal(
	standaloneParagraphUrl({ type: 'paragraph', children: [{ type: 'text', value: 'https://example.test/post' }] }),
	'https://example.test/post',
);
assert.equal(
	standaloneParagraphUrl({ type: 'paragraph', children: [{ type: 'text', value: 'https://example.test/post(2026)/notes' }] }),
	'https://example.test/post(2026)/notes',
);
assert.equal(
	standaloneParagraphUrl({ type: 'paragraph', children: [{ type: 'text', value: 'https://example.test' }] }),
	'https://example.test/',
);
assert.equal(
	standaloneParagraphUrl({ type: 'paragraph', children: [{ type: 'text', value: 'https://example.test?from=standalone' }] }),
	'https://example.test/?from=standalone',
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
		children: [{ type: 'link', url: 'https://example.test/post(2026)/notes', children: [{ type: 'text', value: 'https://example.test/post(2026)/notes' }] }],
	}),
	'https://example.test/post(2026)/notes',
);
assert.equal(
	standaloneParagraphUrl({
		type: 'paragraph',
		children: [{ type: 'link', url: 'https://example.test', children: [{ type: 'text', value: 'https://example.test' }] }],
	}),
	'https://example.test/',
);
assert.equal(
	standaloneParagraphUrl({
		type: 'paragraph',
		children: [{ type: 'link', url: 'https://example.test?from=link', children: [{ type: 'text', value: 'https://example.test?from=link' }] }],
	}),
	'https://example.test/?from=link',
);
assert.equal(
	standaloneParagraphUrl({
		type: 'paragraph',
		children: [{ type: 'link', url: 'https://example.test/post', children: [{ type: 'text', value: 'read more' }] }],
	}),
	undefined,
);

assert.equal(isPublicIp('93.184.216.34'), true);
assert.equal(isPublicIp('127.0.0.1'), false);
assert.equal(isPublicIp('10.0.0.1'), false);
assert.equal(isPublicIp('172.16.0.1'), false);
assert.equal(isPublicIp('192.168.0.1'), false);
assert.equal(isPublicIp('169.254.169.254'), false);
assert.equal(isPublicIp('100.64.0.1'), false);
assert.equal(isPublicIp('100.127.255.255'), false);
assert.equal(isPublicIp('192.0.0.1'), false);
assert.equal(isPublicIp('192.0.0.8'), false);
assert.equal(isPublicIp('192.0.0.9'), true);
assert.equal(isPublicIp('192.0.0.10'), true);
assert.equal(isPublicIp('192.0.0.170'), false);
assert.equal(isPublicIp('192.0.0.171'), false);
assert.equal(isPublicIp('192.0.1.1'), true);
assert.equal(isPublicIp('192.0.2.1'), false);
assert.equal(isPublicIp('192.88.99.1'), false);
assert.equal(isPublicIp('198.18.0.1'), false);
assert.equal(isPublicIp('198.19.255.255'), false);
assert.equal(isPublicIp('::1'), false);
assert.equal(isPublicIp('fc00::1'), false);
assert.equal(isPublicIp('fe80::1'), false);
assert.equal(isPublicIp('2001:4860:4860::8888'), true);
assert.equal(isPublicIp('::ffff:93.184.216.34'), true);
assert.equal(isPublicIp('::ffff:127.0.0.1'), false);
assert.equal(isPublicIp('::ffff:192.0.0.9'), true);
assert.equal(isPublicIp('::ffff:192.0.2.1'), false);
assert.equal(isPublicIp('::ffff:5db8:d822'), true);
assert.equal(isPublicIp('::ffff:7f00:1'), false);
assert.equal(isPublicIp('::ffff:c000:0009'), true);
assert.equal(isPublicIp('::ffff:c000:0201'), false);
assert.equal(isPublicIp('0:0:0:0:0:ffff:5db8:d822'), true);
assert.equal(isPublicIp('0:0:0:0:0:ffff:7f00:1'), false);
assert.equal(isPublicIp('::ffff:0:5db8:d822'), true);
assert.equal(isPublicIp('::ffff:0:7f00:1'), false);
assert.equal(isPublicIp('::ffff:0:0a00:1'), false);
assert.equal(isPublicIp('::ffff:0:c0a8:1'), false);
assert.equal(isPublicIp('::ffff:0:c000:0009'), true);
assert.equal(isPublicIp('::ffff:0:c000:0201'), false);
assert.equal(isPublicIp('0:0:0:0:ffff:0:5db8:d822'), true);
assert.equal(isPublicIp('0:0:0:0:ffff:0:7f00:1'), false);
assert.equal(isPublicIp('::93.184.216.34'), true);
assert.equal(isPublicIp('::127.0.0.1'), false);
assert.equal(isPublicIp('::192.0.0.9'), true);
assert.equal(isPublicIp('::192.0.2.1'), false);
assert.equal(isPublicIp('::5db8:d822'), true);
assert.equal(isPublicIp('::7f00:1'), false);
assert.equal(isPublicIp('64:ff9b::93.184.216.34'), true);
assert.equal(isPublicIp('64:ff9b::127.0.0.1'), false);
assert.equal(isPublicIp('64:ff9b::192.0.0.9'), true);
assert.equal(isPublicIp('64:ff9b::192.0.2.1'), false);
assert.equal(isPublicIp('64:ff9b::5db8:d822'), true);
assert.equal(isPublicIp('64:ff9b::7f00:1'), false);
assert.equal(isPublicIp('64:ff9b:1::5db8:d822'), false);
assert.equal(isPublicIp('2002:5db8:d822::'), true);
assert.equal(isPublicIp('2002:7f00:0001::'), false);
assert.equal(isPublicIp('2002:c000:0009::'), true);
assert.equal(isPublicIp('2002:c000:0201::'), false);

assert.equal(await validatePublicUrl('https://public.example.test/post', { resolver: publicResolver }), true);
assert.equal(await validatePublicUrl('http://127.0.0.1/post', { resolver: publicResolver }), false);
assert.equal(await validatePublicUrl('http://[::1]/post', { resolver: publicResolver }), false);
assert.equal(await validatePublicUrl('http://[::ffff:93.184.216.34]/post', { resolver: publicResolver }), true);
assert.equal(await validatePublicUrl('http://[::ffff:127.0.0.1]/post', { resolver: publicResolver }), false);
assert.equal(await validatePublicUrl('http://[::ffff:5db8:d822]/post', { resolver: publicResolver }), true);
assert.equal(await validatePublicUrl('http://[::ffff:7f00:1]/post', { resolver: publicResolver }), false);
assert.equal(await validatePublicUrl('http://[::ffff:0:5db8:d822]/post', { resolver: publicResolver }), true);
assert.equal(await validatePublicUrl('http://[::ffff:0:7f00:1]/post', { resolver: publicResolver }), false);
assert.equal(await validatePublicUrl('http://[::ffff:0:0a00:1]/post', { resolver: publicResolver }), false);
assert.equal(await validatePublicUrl('http://[::ffff:0:c0a8:1]/post', { resolver: publicResolver }), false);
assert.equal(await validatePublicUrl('http://[::ffff:0:c000:0009]/post', { resolver: publicResolver }), true);
assert.equal(await validatePublicUrl('http://[::ffff:0:c000:0201]/post', { resolver: publicResolver }), false);
assert.equal(await validatePublicUrl('http://[::93.184.216.34]/post', { resolver: publicResolver }), true);
assert.equal(await validatePublicUrl('http://[::127.0.0.1]/post', { resolver: publicResolver }), false);
assert.equal(await validatePublicUrl('http://[64:ff9b::5db8:d822]/post', { resolver: publicResolver }), true);
assert.equal(await validatePublicUrl('http://[64:ff9b::7f00:1]/post', { resolver: publicResolver }), false);
assert.equal(await validatePublicUrl('http://[2002:5db8:d822::]/post', { resolver: publicResolver }), true);
assert.equal(await validatePublicUrl('http://[2002:7f00:0001::]/post', { resolver: publicResolver }), false);
assert.equal(await validatePublicUrl('https://private.example.test/post', { resolver: publicResolver }), false);
assert.equal(await validatePublicUrl('https://metadata.example.test/latest', { resolver: publicResolver }), false);
assert.equal(await validatePublicUrl('file:///etc/passwd', { resolver: publicResolver }), false);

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

let fetchedBlockedInitial = false;
assert.deepEqual(
	await fetchLinkMetadata('http://127.0.0.1:1234/metadata', {
		fetcher: async () => {
			fetchedBlockedInitial = true;
			return new Response('blocked');
		},
		resolver: publicResolver,
	}),
	{},
);
assert.equal(fetchedBlockedInitial, false);

const server = createServer((request, response) => {
	if (request.url === '/public') {
		response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
		response.end('<meta property="og:title" content="Allowed public title"><meta property="og:description" content="Allowed public description">');
		return;
	}
	if (request.url === '/private-image') {
		response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
		response.end('<meta property="og:title" content="Image-safe title"><meta property="og:image" content="http://image-private.example.test/card.png">');
		return;
	}
	if (request.url === '/redirect-private-image') {
		response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
		response.end('<meta property="og:title" content="Redirect-image-safe title"><meta property="og:image" content="https://public.example.test/image-redirect-private">');
		return;
	}
	if (request.url === '/head-ok-get-private') {
		response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
		response.end('<meta property="og:title" content="GET-image-safe title"><meta property="og:image" content="https://public.example.test/head-ok-get-private-image">');
		return;
	}
	if (request.url === '/head-ok-get-private-image') {
		if (request.method === 'HEAD') {
			response.writeHead(200, { 'content-type': 'image/png' });
			response.end();
			return;
		}
		response.writeHead(302, { location: 'http://127.0.0.1/private-image-target.png' });
		response.end();
		return;
	}
	if (request.url === '/image-redirect-private') {
		response.writeHead(302, { location: 'http://127.0.0.1/private-image-target.png' });
		response.end();
		return;
	}
	if (request.url === '/redirect-private') {
		response.writeHead(302, { location: 'http://127.0.0.1/private' });
		response.end();
		return;
	}
	if (request.url === '/redirect-final') {
		response.writeHead(302, { location: '/final/page' });
		response.end();
		return;
	}
	if (request.url === '/final/page') {
		response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
		response.end('<meta property="og:title" content="Redirect title"><meta property="og:image" content="images/card.png">');
		return;
	}
	if (request.url === '/final/images/card.png') {
		response.writeHead(200, { 'content-type': 'image/png' });
		response.end('');
		return;
	}
	if (request.url?.startsWith('/loop')) {
		const next = Number(request.url.slice('/loop'.length)) + 1;
		response.writeHead(302, { location: `/loop${next}` });
		response.end();
		return;
	}
	if (request.url === '/large') {
		response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
		response.end('x'.repeat(64));
		return;
	}
	response.writeHead(500);
	response.end('error');
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const { port } = server.address();
const connectionConstrainedFetches = [];
const connectionConstrainedMethods = [];
const fetchLocal = async (url, init, connectionPolicy) => {
	assert.deepEqual(connectionPolicy?.addresses, [{ address: '93.184.216.34', family: 4 }]);
	connectionConstrainedFetches.push(url);
	connectionConstrainedMethods.push([url, init?.method ?? 'GET']);
	const parsed = new URL(url);
	parsed.protocol = 'http:';
	parsed.hostname = '127.0.0.1';
	parsed.port = String(port);
	const response = await fetch(parsed, init);
	Object.defineProperty(response, 'url', { value: url });
	return response;
};

try {
	assert.deepEqual(await fetchLinkMetadata('https://public.example.test/public', { fetcher: fetchLocal, resolver: publicResolver }), {
		title: 'Allowed public title',
		description: 'Allowed public description',
		image: undefined,
	});
	assert.deepEqual(await fetchLinkMetadata('https://public.example.test/private-image', { fetcher: fetchLocal, resolver: publicResolver }), {
		title: 'Image-safe title',
		description: undefined,
		image: undefined,
	});
	assert.deepEqual(await fetchLinkMetadata('https://public.example.test/redirect-private-image', { fetcher: fetchLocal, resolver: publicResolver }), {
		title: 'Redirect-image-safe title',
		description: undefined,
		image: undefined,
	});
	const headOkGetPrivateMetadata = await fetchLinkMetadata('https://public.example.test/head-ok-get-private', { fetcher: fetchLocal, resolver: publicResolver });
	assert.deepEqual(headOkGetPrivateMetadata, {
		title: 'GET-image-safe title',
		description: undefined,
		image: undefined,
	});
	assert.doesNotMatch(renderLinkCard('https://public.example.test/head-ok-get-private', headOkGetPrivateMetadata), /<img\b/);
	assert.deepEqual(await fetchLinkMetadata('https://public.example.test/failure', { fetcher: fetchLocal, resolver: publicResolver }), {});
	assert.deepEqual(await fetchLinkMetadata('https://public.example.test/redirect-private', { fetcher: fetchLocal, resolver: publicResolver }), {});
	assert.deepEqual(await fetchLinkMetadata('https://public.example.test/loop0', { fetcher: fetchLocal, resolver: publicResolver, maxRedirects: 2 }), {});
	assert.deepEqual(await fetchLinkMetadata('https://public.example.test/large', { fetcher: fetchLocal, resolver: publicResolver, maxBytes: 8 }), {});
	assert.deepEqual(await fetchLinkMetadata('https://redirect.example.test/redirect-final', { fetcher: fetchLocal, resolver: publicResolver }), {
		title: 'Redirect title',
		description: undefined,
		image: undefined,
	});
	assert.equal(
		connectionConstrainedMethods.find(([url]) => url === 'https://public.example.test/head-ok-get-private-image')?.[1],
		'GET',
	);
	assert.deepEqual(
		connectionConstrainedFetches.filter((url) => url.startsWith('https://redirect.example.test/')),
		['https://redirect.example.test/redirect-final', 'https://redirect.example.test/final/page', 'https://redirect.example.test/final/images/card.png'],
	);
} finally {
	server.close();
	await once(server, 'close');
}

const successfulTree = {
	type: 'root',
	children: [{ type: 'paragraph', children: [{ type: 'text', value: 'https://public.example.test/standalone' }] }],
};
await linkCards({
	fixtureMetadata: () => ({ title: 'Build-time title', description: 'Build-time description' }),
})()(successfulTree);
assert.match(successfulTree.children[0].value, /class="external-link-card"/);
assert.match(successfulTree.children[0].value, /Build-time title/);

const fallbackTree = {
	type: 'root',
	children: [{ type: 'paragraph', children: [{ type: 'text', value: 'https://private.example.test/fallback' }] }],
};
await linkCards({ resolver: publicResolver })()(fallbackTree);
assert.equal(fallbackTree.children[0].value, '<p><a href="https://private.example.test/fallback">https://private.example.test/fallback</a></p>');

const budgetTree = {
	type: 'root',
	children: [
		{ type: 'paragraph', children: [{ type: 'text', value: 'https://public.example.test/one' }] },
		{ type: 'paragraph', children: [{ type: 'text', value: 'https://public.example.test/two' }] },
	],
};
await linkCards({
	maxLinksPerDocument: 1,
	fixtureMetadata: () => ({ title: 'Budgeted card' }),
})()(budgetTree);
assert.match(budgetTree.children[0].value, /class="external-link-card"/);
assert.equal(budgetTree.children[1].value, '<p><a href="https://public.example.test/two">https://public.example.test/two</a></p>');

function cleanupFixtureResidue(fixtureId, fixturePath) {
	for (const path of [
		fixturePath,
		resolve('dist'),
		resolve('.astro'),
		resolve('node_modules/.astro'),
	]) {
		rmSync(path, { force: true, recursive: true });
	}
}

function assertNoFixtureResidue(fixtureId, fixturePath) {
	assert.equal(existsSync(fixturePath), false);
	assert.equal(existsSync(resolve('dist')), false);
	assert.equal(existsSync(resolve('.astro')), false);
	assert.equal(existsSync(resolve('node_modules/.astro')), false);
}

function runHermeticOutputFixture(iteration) {
	const fixtureId = `2026-09-01-link-card-fixture-${process.pid}-${Date.now()}-${iteration}`;
	const fixturePath = resolve('src/content/articles', `${fixtureId}.md`);
	cleanupFixtureResidue(fixtureId, fixturePath);
	writeFileSync(
		fixturePath,
		`---
title: "Link card fixture"
description: "A temporary fixture for checking build-time link-card output."
---

<https://fixture.example.test/success>

<https://fixture.example.test/fallback>

This ordinary inline link stays inline: <https://fixture.example.test/inline-reference>.
`,
	);

	try {
		const fixtureMetadata = JSON.stringify({
			'https://fixture.example.test/success': {
				title: 'Hermetic fixture title',
				description: 'Hermetic fixture description',
				image: 'https://fixture.example.test/card.png',
			},
		});
		buildFromCleanState({ WORKBENCH_LINK_CARD_FIXTURES: fixtureMetadata });

		const html = readFileSync(resolve('dist/articles', fixtureId, 'index.html'), 'utf8');
		assert.match(html, /class="external-link-card"/);
		assert.match(html, /Hermetic fixture title/);
		assert.match(html, /Hermetic fixture description/);
		assert.match(html, /src="https:\/\/fixture\.example\.test\/card\.png"/);
		assert.match(html, /<p><a href="https:\/\/fixture\.example\.test\/fallback">https:\/\/fixture\.example\.test\/fallback<\/a><\/p>/);
		assert.match(html, /This ordinary inline link stays inline/);
		assert.doesNotMatch(html, /<script\b/);

		buildFromCleanState({ WORKBENCH_LINK_CARD_FIXTURES: '{}' });
		const fallbackHtml = readFileSync(resolve('dist/articles', fixtureId, 'index.html'), 'utf8');
		assert.doesNotMatch(fallbackHtml, /class="external-link-card"/);
		assert.match(fallbackHtml, /<p><a href="https:\/\/fixture\.example\.test\/success">https:\/\/fixture\.example\.test\/success<\/a><\/p>/);
	} finally {
		cleanupFixtureResidue(fixtureId, fixturePath);
	}
	assertNoFixtureResidue(fixtureId, fixturePath);
}

runHermeticOutputFixture(1);
runHermeticOutputFixture(2);

console.log('Link cards reject non-public destinations, cap redirects and bytes, drop unsafe fetched images, clean fixture residue, render hermetic semantic cards, fall back safely, and preserve inline links.');
