import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import yaml from 'js-yaml';

// The shared deck style (link colours per original theme) lives in the slides/_chrome addon, because Slidev reads
// style.css only from the folder of the deck file and the decks sit in ja/ and en/. Two guards:
// 1. every published deck names the addon, so the style is loaded at all;
// 2. every built deck CSS carries the link variables of the theme the deck picks with `data-link-theme`.

const expected = {
	simple: ['#00008b', '#0000be'],
	white: ['#2a76dd', '#5692e4'],
	beige: ['#8b743d', '#ae924d'],
	genda: ['#c0a171', '#d8c4a6'],
};

// Problems of one built deck: its CSS must define the theme variables and the link rule that uses them.
const problems = (css, theme) => {
	const found = [];
	const values = expected[theme];
	if (!values) return [`unknown data-link-theme "${theme}"`];
	const rule = `html[data-link-theme=${theme}]{--deck-a:${values[0]};--deck-a-hover:${values[1]}}`;
	if (!css.includes(rule)) found.push(`missing ${rule}`);
	if (!/html\[data-link-theme\] \.slidev-layout a\{color:var\(--deck-a\)/.test(css)) found.push('missing the link colour rule');
	return found;
};

// Self-test: the check must be able to FAIL.
const good = Object.entries(expected).map(([t, v]) => `html[data-link-theme=${t}]{--deck-a:${v[0]};--deck-a-hover:${v[1]}}`).join('') + 'html[data-link-theme] .slidev-layout a{color:var(--deck-a);border:0}';
assert.deepEqual(problems(good, 'beige'), [], 'self-test: complete CSS must pass');
assert.equal(problems('', 'beige').length, 2, 'self-test: CSS without the style must fail');
assert.equal(problems(good.replace('#8b743d', '#000000'), 'beige').length, 1, 'self-test: a wrong colour must fail');

const sourceDir = join('src', 'content', 'slides');
const decks = readdirSync(sourceDir, { recursive: true }).map(String).filter((name) => name.endsWith('.md')).sort();
let checked = 0;
for (const name of decks) {
	const slug = name.slice(0, -3).replaceAll('\\', '/');
	const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(join(sourceDir, name), 'utf8'));
	const metadata = match ? yaml.load(match[1]) : null;
	if (!metadata || metadata.draft !== false) continue;
	assert.ok(Array.isArray(metadata.addons) && metadata.addons.includes('./_chrome'), `${name}: front matter must list the addon ./_chrome (the shared deck style)`);
	const theme = metadata.htmlAttrs?.['data-link-theme'];
	assert.ok(theme, `${name}: htmlAttrs needs data-link-theme`);
	const assets = join('dist', 'slides', slug, 'assets');
	const css = readdirSync(assets).filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(assets, f), 'utf8')).join('\n');
	const found = problems(css, theme);
	assert.deepEqual(found, [], `${name}: built CSS lacks the deck style (${found.join('; ')})`);
	checked += 1;
}
assert.ok(checked > 0, 'Expected published decks to check');
console.log(`Slide style check passed: ${checked} decks load the shared style with their theme's link colours.`);
