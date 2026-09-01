import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const host = '127.0.0.1';
const port = 4321;
const origin = `http://${host}:${port}`;
const startupTimeoutMs = 20_000;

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

async function rootHtml() {
	try {
		return await probeRoot();
	} catch {
		const child = spawn('pnpm', ['exec', 'astro', 'dev', '--host', host, '--port', String(port)], {
			cwd: process.cwd(),
			env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
			stdio: ['ignore', 'pipe', 'pipe'],
		});
		const output = [];

		child.stdout.on('data', (chunk) => output.push(chunk.toString()));
		child.stderr.on('data', (chunk) => output.push(chunk.toString()));

		try {
			return await waitForRoot();
		} catch (error) {
			throw new Error(`${error.message}\nAstro dev output:\n${output.join('')}`);
		} finally {
			child.kill('SIGTERM');
			await new Promise((resolveExit) => {
				const timeout = setTimeout(resolveExit, 2_000);
				child.once('exit', () => {
					clearTimeout(timeout);
					resolveExit();
				});
			});
		}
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

assertPreviewConsumerContract(await rootHtml());

console.log(
	`FormForth preview consumer check passed for ${origin}/: localhost dev endpoint, title, root-relative favicon links, and gateway ownership boundary are intact.`,
);
