import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Slides stay light, also when the browser or OS is in dark mode. Two guards:
// 1. every deck pins `colorSchema: light`, so Slidev does not follow prefers-color-scheme;
// 2. the site theme (src/styles/theme.css) is never emitted into a built deck.

const sourceDir = join('src', 'content', 'slides');
const decks = readdirSync(sourceDir).filter((name) => name.endsWith('.md'));
assert.ok(decks.length > 0, 'Expected slide decks under src/content/slides');
for (const name of decks) {
	const text = readFileSync(join(sourceDir, name), 'utf8');
	const frontMatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
	assert.match(frontMatter, /^colorSchema:\s*light\s*$/m, `${name}: pin "colorSchema: light" so OS dark mode cannot change the deck`);
}

// These custom properties exist only in the site theme.
const themeVariables = ['--foreground', '--muted', '--rule', '--link', '--image-backing'];
const textFiles = (dir) => readdirSync(dir, { recursive: true, withFileTypes: true })
	.filter((entry) => entry.isFile() && /\.(css|html)$/.test(entry.name))
	.map((entry) => join(entry.parentPath, entry.name));

// Positive control: the markers above really are in the built site CSS, so a leak would be seen.
const siteCss = readdirSync(join('dist', '_astro')).filter((name) => name.endsWith('.css'))
	.map((name) => readFileSync(join('dist', '_astro', name), 'utf8')).join('\n');
const siteHtml = readFileSync(join('dist', 'index.html'), 'utf8');
for (const variable of themeVariables) {
	assert.ok(siteCss.includes(variable) || siteHtml.includes(variable), `Expected the site build to define ${variable}`);
}

const deckDirs = readdirSync(join('dist', 'slides'), { withFileTypes: true }).filter((entry) => entry.isDirectory());
assert.ok(deckDirs.length > 0, 'Expected built decks under dist/slides');
for (const deck of deckDirs) {
	assert.ok(existsSync(join('dist', 'slides', deck.name, 'index.html')), `Expected dist/slides/${deck.name}/index.html`);
	for (const file of textFiles(join('dist', 'slides', deck.name))) {
		const content = readFileSync(file, 'utf8');
		for (const variable of themeVariables) {
			assert.equal(content.includes(variable), false, `${file} must not contain the site theme variable ${variable}`);
		}
	}
}
console.log(`Slide theme check passed: ${decks.length} decks pin light, ${deckDirs.length} built decks are free of site theme styles.`);
