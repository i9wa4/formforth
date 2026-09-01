import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import { createServer } from 'node:net';
import { resolve } from 'node:path';

const host = '127.0.0.1';
const port = 4321;
const origin = `http://${host}:${port}`;
const startupTimeoutMs = 20_000;
const astroBin = resolve('node_modules/astro/bin/astro.mjs');
const realAstroBin = realpathSync(astroBin);

const packageJson = JSON.parse(readFileSync(resolve('package.json'), 'utf8'));
const wranglerConfig = JSON.parse(readFileSync(resolve('wrangler.jsonc'), 'utf8'));
const astroConfig = readFileSync(resolve('astro.config.mjs'), 'utf8');

function fetchWithTimeout(url, timeoutMs = 2_000) {
	const controller = new AbortController();
	const timeout = setTimeout(() => controller.abort(), timeoutMs);

	return fetch(url, { signal: controller.signal }).finally(() => {
		clearTimeout(timeout);
	});
}

async function probeRoot() {
	const response = await fetchWithTimeout(`${origin}/`);
	assert.equal(response.ok, true, `Expected ${origin}/ to return 2xx`);
	return response.text();
}

async function closeServer(server) {
	if (!server.listening) return;

	await new Promise((resolveClose, rejectClose) => {
		server.close((error) => {
			if (error) {
				rejectClose(error);
				return;
			}
			resolveClose();
		});
	});
}

async function listenOn(hostname, portNumber) {
	const server = createServer();

	await new Promise((resolveListen, rejectListen) => {
		server.once('error', rejectListen);
		server.listen(portNumber, hostname, resolveListen);
	});

	return server;
}

async function assertPortAvailable(hostname, portNumber) {
	let server;

	try {
		server = await listenOn(hostname, portNumber);
	} catch (error) {
		if (error?.code === 'EADDRINUSE') {
			throw new Error(
				`Refusing to validate existing listener on http://${hostname}:${portNumber}/. Stop that process so this check can start and verify its own FormForth dev server.`,
			);
		}

		throw error;
	} finally {
		if (server) await closeServer(server);
	}
}

async function assertPreExistingListenerIsRejected() {
	const blockingServer = await listenOn(host, 0);
	const blockedPort = blockingServer.address().port;

	try {
		await assert.rejects(
			() => assertPortAvailable(host, blockedPort),
			/Refusing to validate existing listener/,
		);
	} finally {
		await closeServer(blockingServer);
	}
}

function listeningPids(portNumber) {
	try {
		return execFileSync('lsof', ['-nP', '-t', `-iTCP:${portNumber}`, '-sTCP:LISTEN'], {
			encoding: 'utf8',
		})
			.trim()
			.split('\n')
			.filter(Boolean)
			.map((pid) => Number(pid));
	} catch {
		return [];
	}
}

function commandLine(pid) {
	return readFileSync(`/proc/${pid}/cmdline`, 'utf8').replaceAll('\0', ' ').trim();
}

function assertOwnedAstroListener() {
	const pids = listeningPids(port);
	assert.notEqual(pids.length, 0, `Expected an Astro listener on ${origin}/ after startup.`);

	for (const pid of pids) {
		const command = commandLine(pid);
		assert.match(
			command,
			new RegExp(`${realAstroBin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`),
			`Listener PID ${pid} is not the Astro dev server started by this check: ${command}`,
		);
	}

	return pids;
}

function killPids(pids, signal) {
	for (const pid of pids) {
		try {
			process.kill(pid, signal);
		} catch (error) {
			if (error?.code !== 'ESRCH') throw error;
		}
	}
}

async function waitForPortRelease() {
	const deadline = Date.now() + 2_000;

	while (Date.now() < deadline) {
		if (listeningPids(port).length === 0) return;
		await new Promise((resolveDelay) => {
			setTimeout(resolveDelay, 100);
		});
	}

	throw new Error(`Astro dev server cleanup left ${origin}/ occupied by PID(s): ${listeningPids(port).join(', ')}`);
}

async function waitForRoot() {
	const deadline = Date.now() + startupTimeoutMs;
	let lastError;

	while (Date.now() < deadline) {
		try {
			return await probeRoot();
		} catch (error) {
			lastError = error;
			await new Promise((resolveDelay) => {
				setTimeout(resolveDelay, 250);
			});
		}
	}

	throw new Error(`Timed out waiting for ${origin}/: ${lastError?.message ?? 'no response'}`);
}

async function terminateChildProcess(child) {
	if (!child.pid) return;

	try {
		process.kill(-child.pid, 'SIGTERM');
	} catch {
		child.kill('SIGTERM');
	}

	const exited = await new Promise((resolveExit) => {
		const timeout = setTimeout(() => resolveExit(false), 2_000);
		child.once('exit', () => {
			clearTimeout(timeout);
			resolveExit(true);
		});
	});

	if (exited) return;

	try {
		process.kill(-child.pid, 'SIGKILL');
	} catch {
		child.kill('SIGKILL');
	}

	await new Promise((resolveExit) => {
		const timeout = setTimeout(resolveExit, 2_000);
		child.once('exit', () => {
			clearTimeout(timeout);
			resolveExit();
		});
	});
}

async function rootHtml() {
	await assertPortAvailable(host, port);

	const child = spawn(process.execPath, [astroBin, 'dev', '--host', host, '--port', String(port)], {
		cwd: process.cwd(),
		detached: true,
		env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
		stdio: ['ignore', 'pipe', 'pipe'],
	});
	const output = [];
	let ownedListenerPids = [];

	child.stdout.on('data', (chunk) => output.push(chunk.toString()));
	child.stderr.on('data', (chunk) => output.push(chunk.toString()));

	try {
		const html = await waitForRoot();
		ownedListenerPids = assertOwnedAstroListener();
		return html;
	} catch (error) {
		throw new Error(`${error.message}\nAstro dev output:\n${output.join('')}`);
	} finally {
		await terminateChildProcess(child);
		killPids(ownedListenerPids, 'SIGTERM');
		await waitForPortRelease().catch(() => {
			killPids(ownedListenerPids, 'SIGKILL');
			return waitForPortRelease();
		});
	}
}

function assertPreviewConsumerContract(html) {
	assert.equal(
		packageJson.scripts.dev,
		'astro dev',
		'The dev script should remain a normal Astro dev server command.',
	);
	assert.deepEqual(
		wranglerConfig.routes.map((route) => route.pattern),
		['formforth.com'],
		'FormForth should not add a dev.formforth.com production route.',
	);
	assert.doesNotMatch(
		astroConfig,
		/\bbase\s*:/,
		'FormForth should not require an Astro base path for the shared preview gateway.',
	);
	assert.match(html, /<title>\s*FormForth\s*<\/title>/, 'Root HTML should expose the actual FormForth title.');
	assert.match(
		html,
		/<link\b[^>]*rel="icon"[^>]*href="\/favicon\.svg"/,
		'The SVG favicon link should remain root-relative.',
	);
	assert.match(
		html,
		/<link\b[^>]*rel="icon"[^>]*href="\/favicon\.ico"/,
		'The ICO favicon link should remain root-relative.',
	);
}

await assertPreExistingListenerIsRejected();
assertPreviewConsumerContract(await rootHtml());

console.log(
	`FormForth preview consumer check passed for ${origin}/: owned localhost dev endpoint, title, root-relative favicon links, gateway ownership boundary, and pre-existing-listener rejection are intact.`,
);
