import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { contentFile, contentNames } from '../src/lib/content-files.mjs';

// Slides stay light, also when the browser or OS is in dark mode. Two guards:
// 1. every deck pins `colorSchema: light`, so Slidev does not follow prefers-color-scheme;
// 2. the site theme (src/styles/theme.css) is never emitted into a built deck.

// These custom properties exist only in the site theme.
const themeVariables = ['--foreground', '--muted', '--rule', '--link', '--image-backing'];

// Every file under `dir` (css, html and js) that contains a site theme variable.
const findLeaks = (dir) => {
	const leaks = [];
	for (const entry of readdirSync(dir, { recursive: true, withFileTypes: true })) {
		if (!entry.isFile() || !/\.(css|html|js|mjs)$/.test(entry.name)) continue;
		const file = join(entry.parentPath, entry.name);
		const content = readFileSync(file, 'utf8');
		for (const variable of themeVariables) {
			if (content.includes(variable)) leaks.push(`${file} contains ${variable}`);
		}
	}
	return leaks;
};

// Self-test: the scanner must be able to FAIL, otherwise "no leaks" proves nothing.
const fixtureRoot = mkdtempSync(join(tmpdir(), 'slide-theme-'));
try {
	const cleanDeck = join(fixtureRoot, 'clean');
	const leakyDeck = join(fixtureRoot, 'leaky');
	for (const deck of [cleanDeck, leakyDeck]) mkdirSync(join(deck, 'assets'), { recursive: true });
	writeFileSync(join(cleanDeck, 'index.html'), '<html></html>');
	writeFileSync(join(cleanDeck, 'assets', 'app.css'), ':root{--slidev-theme:1}');
	writeFileSync(join(leakyDeck, 'index.html'), '<style>body{color:var(--foreground)}</style>');
	writeFileSync(join(leakyDeck, 'assets', 'app.css'), ':root{--muted:#a3a3a3}');
	writeFileSync(join(leakyDeck, 'assets', 'app.js'), 'document.body.style.setProperty("--image-backing","#fff")');
	assert.deepEqual(findLeaks(cleanDeck), [], 'self-test: a clean deck must pass');
	const found = findLeaks(leakyDeck);
	assert.equal(found.length, 3, `self-test: a deck with site theme variables in html, css and js must fail, got ${found.length}`);
	assert.ok(found.some((line) => line.endsWith('app.js contains --image-backing')), 'self-test: the scanner must read .js files');
} finally {
	rmSync(fixtureRoot, { recursive: true, force: true });
}

// Decks live in src/content/<lang>/slides/ (ja or en).
const decks = contentNames('slides').sort();
assert.ok(decks.length > 0, 'Expected slide decks under src/content/<lang>/slides');
for (const name of decks) {
	const text = readFileSync(contentFile('slides', name), 'utf8');
	const frontMatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
	assert.match(frontMatter, /^colorSchema:\s*light\s*$/m, `${name}: pin "colorSchema: light" so OS dark mode cannot change the deck`);
}

// Positive control: the markers above really are in the built site CSS, so a leak would be seen.
const siteCss = readdirSync(join('dist', '_astro')).filter((name) => name.endsWith('.css'))
	.map((name) => readFileSync(join('dist', '_astro', name), 'utf8')).join('\n');
const siteHtml = readFileSync(join('dist', 'en', 'index.html'), 'utf8');
for (const variable of themeVariables) {
	assert.ok(siteCss.includes(variable) || siteHtml.includes(variable), `Expected the site build to define ${variable}`);
}

// Every published source deck must have a built deck at the same path, and no other deck folder may exist.
// A deck source is <lang>/<name>.md and its built deck is dist/<lang>/slides/<name>/. A draft deck is not built.
const isDraft = (name) => /^draft:\s*true\s*(#.*)?$/m.test(readFileSync(contentFile('slides', name), 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '');
const builtDecks = decks.filter((name) => !isDraft(name)).map((name) => name.slice(0, -'.md'.length));
const deckDirs = ['ja', 'en'].flatMap((lang) => readdirSync(join('dist', lang, 'slides'), { recursive: true }).map(String)
	.filter((name) => name.endsWith('/index.html') && name.split('/').length === 2)
	.map((name) => `${lang}/${name.slice(0, -'/index.html'.length)}`)).sort();
assert.deepEqual(deckDirs, [...builtDecks].sort(), 'Built decks under dist/<lang>/slides must equal the deck sources');
for (const deck of builtDecks) {
	const [lang, ...name] = deck.split('/');
	assert.deepEqual(findLeaks(join('dist', lang, 'slides', ...name)), [], `dist/${lang}/slides/${name.join('/')} must not contain the site theme`);
}
console.log(`Slide theme check passed: self-test ok, ${decks.length} decks pin light, ${builtDecks.length} built decks (css, html, js) are free of site theme styles.`);
