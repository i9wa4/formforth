import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, readFileSync, unlinkSync } from 'node:fs';
import { createConnection, createServer } from 'node:net';
import { once } from 'node:events';
import { resolve } from 'node:path';
import { buildArticleToc } from '../src/content/article-toc.mjs';

const articleOutput = resolve('dist/articles/2026-08-28-welcome-to-the-workbench/index.html');
const duplicateFixturePath = '/articles/2026-08-30-toc-duplicate-headings-fixture/';
const headingFreeFixturePath = '/articles/2026-08-30-toc-heading-free-fixture/';
const developmentLockPath = resolve('.astro/dev.json');

const fixture = buildArticleToc([
	{ depth: 1, slug: 'title', text: 'Title' },
	{ depth: 2, slug: 'first', text: 'First' },
	{ depth: 4, slug: 'skipped', text: 'Skipped level' },
	{ depth: 3, slug: 'third', text: 'Third level' },
	{ depth: 4, slug: 'fourth', text: 'Fourth level' },
	{ depth: 2, slug: 'second', text: 'Second' },
	{ depth: 2, slug: 'repeat', text: 'Repeat' },
	{ depth: 2, slug: 'repeat-1', text: 'Repeat' },
	{ depth: 3, slug: '', text: 'No target' },
	{ depth: 3, slug: 'empty', text: '   ' },
	{ depth: 5, slug: 'too-deep', text: 'Too deep' },
]);

assert.deepEqual(fixture, [
	{
		depth: 2,
		slug: 'first',
		text: 'First',
		children: [
			{ depth: 4, slug: 'skipped', text: 'Skipped level', children: [] },
			{
				depth: 3,
				slug: 'third',
				text: 'Third level',
				children: [{ depth: 4, slug: 'fourth', text: 'Fourth level', children: [] }],
			},
		],
	},
	{ depth: 2, slug: 'second', text: 'Second', children: [] },
	{ depth: 2, slug: 'repeat', text: 'Repeat', children: [] },
	{ depth: 2, slug: 'repeat-1', text: 'Repeat', children: [] },
]);
assert.deepEqual(buildArticleToc([]), []);
assert.deepEqual(buildArticleToc([{ depth: 1, slug: 'title', text: 'Title' }]), []);

function tableOfContentsLinks(html) {
	const navigation = html.match(/<nav class="table-of-contents" aria-label="Table of contents"[\s\S]*?<\/nav>/)?.[0];
	return navigation
		? [...navigation.matchAll(/<a href="#([^\"]+)"[^>]*>([^<]+)<\/a>/g)].map(([, slug, text]) => [slug, text])
		: [];
}

const delay = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

async function allocatePort() {
	const reservation = createServer();
	await new Promise((resolve, reject) => {
		reservation.once('error', reject);
		reservation.listen(0, '127.0.0.1', resolve);
	});
	const { port } = reservation.address();
	await new Promise((resolve, reject) => reservation.close((error) => (error ? reject(error) : resolve())));
	return port;
}

async function isListening(port) {
	return new Promise((resolve) => {
		const connection = createConnection({ host: '127.0.0.1', port });
		connection.once('connect', () => connection.end(() => resolve(true)));
		connection.once('error', () => resolve(false));
	});
}

function readDevelopmentLock() {
	try {
		return JSON.parse(readFileSync(developmentLockPath, 'utf8'));
	} catch {
		return undefined;
	}
}

function ownsDevelopmentLock(server, port) {
	const lock = readDevelopmentLock();
	return lock?.pid === server.pid && lock.port === port && lock.url === `http://127.0.0.1:${port}`;
}

function removeOwnedDevelopmentLock(server, port) {
	if (existsSync(developmentLockPath)) {
		assert.equal(
			ownsDevelopmentLock(server, port),
			true,
			`Refusing to remove development lock not owned by checker PID ${server.pid} on port ${port}`,
		);
		unlinkSync(developmentLockPath);
	}
	assert.equal(existsSync(developmentLockPath), false, 'Development lock remained after checker shutdown');
}

function signalDevelopmentProcessGroup(server, signal) {
	try {
		process.kill(-server.pid, signal);
	} catch (error) {
		if (error.code !== 'ESRCH') {
			throw error;
		}
	}
}

async function stopDevelopmentServer(server, port) {
	try {
		if (server.exitCode === null) {
			signalDevelopmentProcessGroup(server, 'SIGTERM');
			await Promise.race([once(server, 'exit'), delay(5_000)]);
		}
		if (server.exitCode === null) {
			signalDevelopmentProcessGroup(server, 'SIGKILL');
			await once(server, 'exit');
		}
		assert.notEqual(server.exitCode, null, `Development process ${server.pid} did not exit`);
	} finally {
		removeOwnedDevelopmentLock(server, port);
		assert.equal(await isListening(port), false, `Development listener remained on port ${port}`);
	}
}

async function startDevelopmentServer() {
	const port = await allocatePort();
	assert.equal(await isListening(port), false, `Allocated port is unexpectedly already listening: ${port}`);
	assert.equal(existsSync(developmentLockPath), false, 'Refusing to start while a development lock already exists');
	const server = spawn(process.execPath, [resolve('node_modules/astro/bin/astro.mjs'), 'dev', '--host', '127.0.0.1', '--port', String(port), '--json'], {
		detached: true,
		env: { ...process.env, ASTRO_DEV_BACKGROUND: '1' },
		stdio: 'ignore',
	});

	try {
		for (let attempt = 0; attempt < 40; attempt += 1) {
			if (server.exitCode !== null) {
				throw new Error(`Astro development server exited with code ${server.exitCode}`);
			}

			const lock = readDevelopmentLock();
			if (lock?.pid === server.pid && lock.port === port && lock.url === `http://127.0.0.1:${port}`) {
				const response = await fetch(lock.url);
				if (response.ok) {
					return { port, server };
				}
			}

			await delay(250);
		}

		throw new Error('Fresh Astro development server did not become ready');
	} catch (error) {
		await stopDevelopmentServer(server, port);
		throw error;
	}
}

async function withDevelopmentServer(run) {
	const developmentServer = await startDevelopmentServer();
	try {
		return await run(developmentServer);
	} finally {
		await stopDevelopmentServer(developmentServer.server, developmentServer.port);
	}
}

async function developmentPage(port, path) {
	const response = await fetch(`http://127.0.0.1:${port}${path}`);
	assert.equal(response.status, 200, `Expected development route: ${path}`);
	return response.text();
}

execFileSync('pnpm', ['build'], { stdio: 'inherit' });

const html = readFileSync(articleOutput, 'utf8');
const expectedHeadings = [
	['a-durable-publishing-space', 'A durable publishing space'],
	['stable-public-identifiers', 'Stable public identifiers'],
	['what-comes-next', 'What comes next'],
];

assert.match(html, /<nav class="table-of-contents" aria-label="Table of contents"/);
assert.match(html, /<meta name="viewport" content="width=device-width"/);
assert.doesNotMatch(html, /<script\b/);
assert.deepEqual(tableOfContentsLinks(html), expectedHeadings);
assert.equal(tableOfContentsLinks(html).length, expectedHeadings.length);

for (const [slug, text] of expectedHeadings) {
	assert.match(html, new RegExp(`<h[234] id="${slug}">${text}</h[234]>`));
}

assert.match(
	html,
	/<li[^>]*><a href="#a-durable-publishing-space"[^>]*>A durable publishing space<\/a><ol[^>]*><li[^>]*><a href="#stable-public-identifiers"/,
);

let firstPort;
await withDevelopmentServer(async ({ port }) => {
	firstPort = port;
});
assert.equal(await isListening(firstPort), false, 'Initial start/stop regression left its listener behind');
assert.equal(existsSync(developmentLockPath), false, 'Initial start/stop regression left its lock behind');

let controlledFailurePort;
await assert.rejects(
	withDevelopmentServer(async ({ port }) => {
		controlledFailurePort = port;
		throw new Error('Controlled development-server failure');
	}),
	/Controlled development-server failure/,
);
assert.equal(await isListening(controlledFailurePort), false, 'Failure-path regression left its listener behind');
assert.equal(existsSync(developmentLockPath), false, 'Failure-path regression left its lock behind');

await withDevelopmentServer(async ({ port }) => {
	const duplicateHtml = await developmentPage(port, duplicateFixturePath);
	const duplicateLinks = tableOfContentsLinks(duplicateHtml);
	const expectedDuplicateLinks = [
		['repeat', 'Repeat'],
		['repeat-1', 'Repeat'],
		['child-heading', 'Child heading'],
	];

	assert.deepEqual(duplicateLinks, expectedDuplicateLinks);
	assert.equal(duplicateLinks.length, expectedDuplicateLinks.length);
	for (const [slug, text] of expectedDuplicateLinks) {
		assert.match(duplicateHtml, new RegExp(`<h[234] id="${slug}">${text}</h[234]>`));
	}

	const headingFreeHtml = await developmentPage(port, headingFreeFixturePath);
	assert.doesNotMatch(headingFreeHtml, /aria-label="Table of contents"/);
});
assert.equal(existsSync(developmentLockPath), false, 'Checker completed while its development lock remained');

console.log('Article TOC preserves rendered heading order/count, nested semantics, generated duplicate anchors, heading-free omission, mobile viewport, no-JS output, and hermetic success and failure-path cleanup.');
