import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import * as yaml from 'js-yaml';
import { contentFile, contentNames } from '../src/lib/content-files.mjs';
import { deadlineError, NotSettled, retryOnce } from './retry-once.mjs';

// Every slide of every published deck must end above its footer. The footer is new (main has none), and a slide
// whose content reaches it would print text on text. This renders each slide in headless Chrome at 1280 x 720
// and compares the lowest content (text, images, frames) with the top of the footer, in the same coordinates.
// A slide that is too tall is shrunk by the deck chrome (src/content/_chrome/global-bottom.vue, data-fit);
// this check fails when something still reaches the footer.
// Chrome: set CHROME_BIN, or have google-chrome / chromium on the PATH (GitHub's ubuntu runners do).
// Usage: node scripts/check-slide-footer-room.mjs [--slug <ja/deck>] [--table]

const GAP = 0.5; // a content bottom within half a pixel of the footer top still counts as touching

// The one rule: content must end above the footer.
export const overlaps = (contentBottom, footerTop) => contentBottom > footerTop - GAP;

// Self-test: the rule must be able to FAIL.
assert.equal(overlaps(520, 521), false, 'self-test: content above the footer must pass');
assert.equal(overlaps(521, 521), true, 'self-test: content touching the footer must fail');
assert.equal(overlaps(540, 521), true, 'self-test: content below the footer top must fail');

const chromeCandidates = [
	process.env.CHROME_BIN,
	'/usr/bin/google-chrome',
	'/usr/bin/google-chrome-stable',
	'/usr/bin/chromium',
	'/usr/bin/chromium-browser',
	'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);
const chrome = chromeCandidates.find((path) => existsSync(path));
assert.ok(chrome, `Chrome not found. Set CHROME_BIN. Looked for: ${chromeCandidates.join(', ')}`);

const args = process.argv.slice(2);
const only = args.includes('--slug') ? args[args.indexOf('--slug') + 1] : undefined;
const showTable = args.includes('--table');

const slugs = contentNames('slides').sort()
	.filter((name) => {
		const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(contentFile('slides', name), 'utf8'));
		return match && yaml.load(match[1])?.draft === false;
	})
	.map((name) => name.slice(0, -3).replaceAll('\\', '/'))
	.filter((slug) => only === undefined || slug === only);
assert.ok(slugs.length > 0, 'Expected published decks to check');

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json' };
const server = createServer((request, response) => {
	let path = decodeURIComponent(request.url.split('?')[0].split('#')[0]);
	if (path.endsWith('/')) path += 'index.html';
	try {
		const body = readFileSync(join('dist', path));
		response.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' });
		response.end(body);
	} catch {
		response.writeHead(404);
		response.end();
	}
}).listen(0, '127.0.0.1');
await new Promise((resolve) => server.once('listening', resolve));
const base = `http://127.0.0.1:${server.address().port}`;

// Runs in the page: the lowest content of one slide and the top of the footer (viewport coordinates).
const measure = (n) => `(() => {
	const footer = document.querySelector('.deck-footer');
	const layout = document.querySelector('[data-slidev-no="${n}"] .slidev-layout') ?? document.querySelector('.slidev-layout');
	if (!footer || !layout || layout.getBoundingClientRect().height === 0) return JSON.stringify({ missing: true });
	const replaced = new Set(['IMG', 'SVG', 'IFRAME', 'VIDEO', 'CANVAS', 'PICTURE']);
	let bottom = 0;
	for (const el of layout.querySelectorAll('*')) {
		const own = [...el.childNodes].some((c) => c.nodeType === Node.TEXT_NODE && (c.textContent ?? '').trim() !== '');
		if (!own && !replaced.has(el.tagName.toUpperCase()) && !el.shadowRoot) continue;
		const style = getComputedStyle(el);
		if (style.display === 'none' || style.visibility === 'hidden') continue;
		const rect = el.getBoundingClientRect();
		if (rect.width === 0 || rect.height === 0) continue;
		bottom = Math.max(bottom, rect.bottom);
	}
	return JSON.stringify({ bottom, footerTop: footer.getBoundingClientRect().top, fit: layout.getAttribute('data-fit'), number: document.querySelector('.deck-number')?.textContent ?? '' });
})()`;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Chrome, the deck script and the fit run at their own pace, and four Chromes share the machine, so nothing here
// sleeps for a fixed time. Every step polls for the thing it needs and fails with a message that names it.
const WAIT_MS = 15000;
const waitFor = async (evaluate, expression, what, slug) => {
	const deadline = Date.now() + WAIT_MS;
	for (;;) {
		const value = await evaluate(expression);
		if (value) return value;
		assert.ok(Date.now() < deadline, `${slug}: timed out after ${WAIT_MS / 1000} s waiting for ${what}`);
		await sleep(100);
	}
};
// The same measurement four times in a row (150 ms apart) means the fit and any late image have settled.
const settle = async (evaluate, expression, slug, n) => {
	const deadline = Date.now() + WAIT_MS;
	let previous;
	let same = 0;
	for (;;) {
		const m = JSON.parse(await evaluate(expression));
		const key = m.missing ? 'missing' : `${m.bottom.toFixed(2)}|${m.footerTop.toFixed(2)}|${m.fit}`;
		same = key === previous ? same + 1 : 0;
		previous = key;
		if (same >= 4 && !m.missing) return m;
		if (Date.now() >= deadline) throw deadlineError(key, `${slug} #${n}: the measurement did not settle within ${WAIT_MS / 1000} s (last: ${key})`);
		await sleep(150);
	}
};

// Nothing below may wait for ever: every Chrome command, the start of Chrome and each deck have a deadline, and a
// deck that runs out of time kills its Chrome and fails with a message that names the deck.
const CDP_MS = 20000;
const DECK_MS = 180000;
const browsers = new Set();
const withTimeout = (promise, ms, what) => {
	let timer;
	const limit = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`timed out after ${ms / 1000} s: ${what}`)), ms); });
	return Promise.race([promise, limit]).finally(() => clearTimeout(timer));
};

const scanDeck = async (slug) => {
	const profile = mkdtempSync(join(tmpdir(), 'footer-room-'));
	// Port 0: Chrome picks a free port and writes it to DevToolsActivePort, so two Chromes (or any other program) never share one.
	const browser = spawn(chrome, ['--headless=new', '--disable-gpu', '--no-sandbox', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
	browsers.add(browser);
	let deckTimer;
	const watchdog = new Promise((_, reject) => { deckTimer = setTimeout(() => { browser.kill(); reject(new Error(`${slug}: the deck was not finished within ${DECK_MS / 1000} s`)); }, DECK_MS); });
	const work = async () => {
		let port;
		for (let i = 0; i < 100 && !port; i += 1) {
			try { port = Number(readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]); } catch { /* not written yet */ }
			if (!port) await sleep(200);
		}
		assert.ok(port, `${slug}: Chrome did not report its debugging port`);
		let targets;
		for (let i = 0; i < 100; i += 1) {
			try { targets = await (await fetch(`http://127.0.0.1:${port}/json`, { signal: AbortSignal.timeout(2000) })).json(); if (targets.some((t) => t.type === 'page')) break; } catch { /* not up yet */ }
			await sleep(200);
		}
		assert.ok(targets?.some((t) => t.type === 'page'), `${slug}: Chrome did not start`);
		const socket = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
		await withTimeout(new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = () => reject(new Error('the debugging socket failed to open')); }), CDP_MS, `${slug}: opening the debugging socket`);
		let counter = 0;
		const pending = new Map();
		socket.onmessage = (event) => { const m = JSON.parse(event.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
		socket.onclose = () => { for (const resolve of pending.values()) resolve({ error: 'socket closed' }); pending.clear(); };
		const send = (method, params = {}) => withTimeout(new Promise((resolve) => { counter += 1; pending.set(counter, resolve); socket.send(JSON.stringify({ id: counter, method, params })); }), CDP_MS, `${slug}: Chrome command ${method}`);
		const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true })).result?.result?.value;
		await send('Page.enable');
		await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
		await send('Page.navigate', { url: `${base}/${slug.split('/')[0]}/slides/${slug.split('/').slice(1).join('/')}/#/1` });
		const numberText = await waitFor(evaluate, `(() => { const t = document.querySelector('.deck-number')?.textContent ?? ''; return document.querySelector('.deck-footer') && document.querySelector('.slidev-layout') && /\\d+\\s*\\/\\s*\\d+/.test(t) ? t : ''; })()`, 'the footer, a slide layout and the slide count', slug);
		const total = Number(/\/\s*(\d+)/.exec(numberText)?.[1]);
		assert.ok(total > 0, `${slug}: could not read the slide count from "${numberText}"`);
		const rows = [];
		for (let n = 1; n <= total; n += 1) {
			// A slide that does not settle gets one more try, on that slide only. The try is as strict as the first:
			// the same four equal measurements in a row and the same overlap rule. A second failure fails the check.
			const showAndSettle = async () => {
				await evaluate(`location.hash = '#/${n}'`);
				await waitFor(evaluate, `(document.querySelector('.deck-number')?.textContent ?? '').trim().startsWith('${n} /')`, `slide ${n} of ${total} to be shown`, slug);
				return settle(evaluate, measure(n), slug, n);
			};
			const m = await retryOnce(showAndSettle, { retryable: (error) => error instanceof NotSettled, onRetry: (error) => console.log(`${error.message}; trying this slide once more`) });
			rows.push({ slug, n, total, ...m });
		}
		socket.close();
		return rows;
	};
	try {
		return await Promise.race([work(), watchdog]);
	} finally {
		clearTimeout(deckTimer);
		const exited = new Promise((resolve) => browser.once('exit', resolve));
		browser.kill();
		await Promise.race([exited, sleep(3000)]);
		browsers.delete(browser);
		// Chrome may still be flushing its profile for a moment; the folder is only a temp profile.
		try { rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch { /* left in the OS temp folder */ }
	}
};

// Four decks at a time, each in its own Chrome. The first failure stops the others.
const results = [];
const queue = [...slugs];
const workers = Array.from({ length: Math.min(4, queue.length) }, () => (async () => {
	while (queue.length > 0) results.push(...await scanDeck(queue.shift()));
})());
try {
	await Promise.all(workers);
} catch (error) {
	queue.length = 0;
	for (const open of browsers) open.kill();
	throw error;
} finally {
	server.close();
}

results.sort((a, b) => (a.slug === b.slug ? a.n - b.n : a.slug.localeCompare(b.slug)));
const missing = results.filter((r) => r.missing);
const bad = results.filter((r) => !r.missing && overlaps(r.bottom, r.footerTop));
const fitted = results.filter((r) => r.fit);
if (showTable) {
	console.log('deck | slide | content bottom | footer top | fit zoom | result');
	for (const r of results) console.log(`${r.slug} | ${r.n}/${r.total} | ${r.missing ? '-' : r.bottom.toFixed(1)} | ${r.missing ? '-' : r.footerTop.toFixed(1)} | ${r.fit ?? '-'} | ${r.missing ? 'MISSING' : overlaps(r.bottom, r.footerTop) ? 'OVERLAP' : 'ok'}`);
}
assert.deepEqual(missing.map((r) => `${r.slug} #${r.n}`), [], 'Slides without a footer or layout');
assert.deepEqual(
	bad.map((r) => `${r.slug} #${r.n}: content ends at ${r.bottom.toFixed(1)}, footer starts at ${r.footerTop.toFixed(1)}`),
	[],
	'Slides whose content reaches the footer',
);
console.log(`Footer room check passed: ${results.length} slides in ${slugs.length} decks end above the footer (${fitted.length} shrunk to fit, smallest zoom ${fitted.length > 0 ? Math.min(...fitted.map((r) => Number(r.fit))) : 1}).`);
// The shrink depends on the installed fonts, so the summary alone cannot be checked against another machine.
// Name every shrunk slide, one per line, so a log can be compared with a local run or with a claim about one slide.
for (const r of fitted) console.log(`  shrunk: ${r.slug} #${r.n}/${r.total} zoom ${r.fit}`);
