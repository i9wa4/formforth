import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { createServer } from 'node:net';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const host = '127.0.0.1';
const port = Number(process.env.FORMFORTH_PREVIEW_PORT ?? 4321);
assert.ok(Number.isInteger(port) && port >= 1024 && port <= 65535, 'FORMFORTH_PREVIEW_PORT must be an unprivileged TCP port.');
const origin = `http://${host}:${port}`;
const startupTimeoutMs = 20_000;
const astroBin = resolve('node_modules/astro/bin/astro.mjs');
const realAstroBin = realpathSync(astroBin);
const escapedAstroBinPaths = [astroBin, realAstroBin]
	.map((path) => path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
	.join('|');
const signalReadyLine = 'FORMFORTH_PREVIEW_CHECK_SIGNAL_READY';
const mode = process.env.FORMFORTH_PREVIEW_CHECK_MODE ?? 'check';
const activeServer = {
	child: undefined,
	listenerPids: [],
};
let cleanupPromise;

const packageJson = JSON.parse(readFileSync(resolve('package.json'), 'utf8'));
const wranglerConfig = JSON.parse(readFileSync(resolve('wrangler.jsonc'), 'utf8'));
const astroConfig = existsSync(resolve('astro.config.mjs'))
	? readFileSync(resolve('astro.config.mjs'), 'utf8')
	: '';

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
				`Refusing to validate existing listener on http://${hostname}:${portNumber}/. Stop that process so this check can start and verify its own Formforth dev server.`,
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
	if (process.platform === 'linux') {
		return readFileSync(`/proc/${pid}/cmdline`, 'utf8').replaceAll('\0', ' ').trim();
	}
	return execFileSync('ps', ['-p', String(pid), '-o', 'command='], { encoding: 'utf8' }).trim();
}

function assertOwnedAstroListener() {
	const pids = listeningPids(port);
	assert.notEqual(pids.length, 0, `Expected an Astro listener on ${origin}/ after startup.`);

	for (const pid of pids) {
		const command = commandLine(pid);
		assert.match(
			command,
			new RegExp(`(?:${escapedAstroBinPaths})\\b`),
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

function forgetActiveServer(child) {
	if (activeServer.child !== child) return;

	activeServer.child = undefined;
	activeServer.listenerPids = [];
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

async function cleanupActiveServer() {
	if (cleanupPromise) return cleanupPromise;

	cleanupPromise = (async () => {
		const child = activeServer.child;
		const listenerPids = activeServer.listenerPids;

		if (child) await terminateChildProcess(child);

		if (listenerPids.length > 0) {
			killPids(listenerPids, 'SIGTERM');
		}

		await waitForPortRelease().catch(() => {
			if (listenerPids.length > 0) {
				killPids(listenerPids, 'SIGKILL');
			}

			return waitForPortRelease();
		});

		forgetActiveServer(child);
	})();

	return cleanupPromise;
}

function installSignalHandlers() {
	for (const signal of ['SIGINT', 'SIGTERM']) {
		process.once(signal, () => {
			cleanupActiveServer()
				.catch((error) => {
					console.error(error.message);
					process.exitCode = 1;
				})
				.finally(() => {
					process.exit(process.exitCode ?? (signal === 'SIGINT' ? 130 : 143));
				});
		});
	}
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
	activeServer.child = child;
	activeServer.listenerPids = ownedListenerPids;
	cleanupPromise = undefined;

	child.stdout.on('data', (chunk) => output.push(chunk.toString()));
	child.stderr.on('data', (chunk) => output.push(chunk.toString()));

	try {
		const html = await waitForRoot();
		ownedListenerPids = assertOwnedAstroListener();
		activeServer.listenerPids = ownedListenerPids;
		return html;
	} catch (error) {
		throw new Error(`${error.message}\nAstro dev output:\n${output.join('')}`);
	} finally {
		await cleanupActiveServer();
	}
}

async function signalCleanupTarget() {
	await assertPortAvailable(host, port);

	const child = spawn(process.execPath, [astroBin, 'dev', '--host', host, '--port', String(port)], {
		cwd: process.cwd(),
		detached: true,
		env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
		stdio: ['ignore', 'pipe', 'pipe'],
	});
	const output = [];
	activeServer.child = child;
	activeServer.listenerPids = [];
	cleanupPromise = undefined;

	child.stdout.on('data', (chunk) => output.push(chunk.toString()));
	child.stderr.on('data', (chunk) => output.push(chunk.toString()));

	try {
		await waitForRoot();
		activeServer.listenerPids = assertOwnedAstroListener();
		console.log(signalReadyLine);
		setInterval(() => {}, 1_000);
		await new Promise(() => {});
	} catch (error) {
		throw new Error(`${error.message}\nAstro dev output:\n${output.join('')}`);
	}
}

async function assertSignalCleanupReleasesPort() {
	await assertPortAvailable(host, port);

	const child = spawn(process.execPath, [fileURLToPath(import.meta.url)], {
		cwd: process.cwd(),
		env: { ...process.env, FORMFORTH_PREVIEW_CHECK_MODE: 'signal-target' },
		stdio: ['ignore', 'pipe', 'pipe'],
	});
	const output = [];

	child.stdout.on('data', (chunk) => output.push(chunk.toString()));
	child.stderr.on('data', (chunk) => output.push(chunk.toString()));

	await new Promise((resolveReady, rejectReady) => {
		const deadline = setTimeout(() => {
			rejectReady(new Error(`Timed out waiting for SIGINT cleanup target.\nOutput:\n${output.join('')}`));
		}, startupTimeoutMs);
		const handleReady = (chunk) => {
			if (chunk.toString().includes(signalReadyLine)) {
				clearTimeout(deadline);
				child.stdout.off('data', handleReady);
				child.off('exit', handleExitBeforeReady);
				resolveReady();
			}
		};
		const handleExitBeforeReady = (code, signal) => {
			clearTimeout(deadline);
			child.stdout.off('data', handleReady);
			rejectReady(new Error(`SIGINT cleanup target exited before ready: code ${code}, signal ${signal}.\nOutput:\n${output.join('')}`));
		};

		child.stdout.on('data', handleReady);
		child.once('exit', handleExitBeforeReady);
	});

	child.kill('SIGINT');

	const exited = await new Promise((resolveExit) => {
		const timeout = setTimeout(() => resolveExit(false), 5_000);
		child.once('exit', (code) => {
			clearTimeout(timeout);
			resolveExit(code === 130);
		});
	});

	assert.equal(exited, true, `SIGINT cleanup target did not exit cleanly.\nOutput:\n${output.join('')}`);
	await waitForPortRelease();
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
		'Formforth should not add a dev.formforth.com production route.',
	);
	assert.doesNotMatch(
		astroConfig,
		/\bbase\s*:/,
		'Formforth should not require an Astro base path for the shared preview gateway.',
	);
	assert.match(html, /<title>\s*Formforth\s*<\/title>/, 'Root HTML should expose the Formforth title.');
	assert.doesNotMatch(html, /<link\b[^>]*rel=[\"'](?:shortcut )?icon[\"']/i, 'Root HTML should not link an icon.');
}

installSignalHandlers();

if (mode === 'signal-target') {
	await signalCleanupTarget();
} else {
	await assertPreExistingListenerIsRejected();
	await assertSignalCleanupReleasesPort();
	assertPreviewConsumerContract(await rootHtml());

	console.log(
		`Formforth preview consumer check passed for ${origin}/: owned localhost dev endpoint, title, no icon links, gateway ownership boundary, pre-existing-listener rejection, and SIGINT cleanup are intact.`,
	);
}
