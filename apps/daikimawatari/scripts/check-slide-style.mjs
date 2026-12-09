import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import * as yaml from 'js-yaml';
import { contentFile, contentNames } from '../src/lib/content-files.mjs';

// The shared deck style (link colours per original theme) lives in the _chrome addon (src/content/_chrome),
// because Slidev reads style.css only from the folder of the deck file and the decks sit in ja/slides/ and en/slides/. Two guards:
// 1. every published deck names the addon, so the style is loaded at all;
// 2. every built deck CSS carries the link variables of the theme the deck picks with `data-link-theme`.

const expected = {
	// [link, link hover, footer and slide-number grey]. The grey is the value the built CSS holds (minified: rgb(151, 154, 155) is #979a9b).
	simple: ['#00008b', '#0000be', '#4d4d4d'],
	white: ['#2a76dd', '#5692e4', '#6f6f6f'],
	beige: ['#8b743d', '#ae924d', 'gray'],
	genda: ['#c0a171', '#d8c4a6', '#979a9b'],
};

// Problems of one built deck: its CSS must define the theme variables and the link rule that uses them.
const problems = (css, theme) => {
	const found = [];
	const values = expected[theme];
	if (!values) return [`unknown data-link-theme "${theme}"`];
	// The theme block holds the two link colours and the footer grey; more variables may follow.
	const rule = `html[data-link-theme=${theme}]{--deck-a:${values[0]};--deck-a-hover:${values[1]};--deck-muted:${values[2]}`;
	if (!css.includes(`${rule};`) && !css.includes(`${rule}}`)) found.push(`missing ${rule}}`);
	if (!/html\[data-link-theme\] \.slidev-layout a\{color:var\(--deck-a\)/.test(css)) found.push('missing the link colour rule');
	if (!/html\[data-link-theme\] \.slidev-layout a:hover\{color:var\(--deck-a-hover\)/.test(css)) found.push('missing the link hover colour rule');
	return found;
};

// The theme each deck must pick, from the original Quarto decks. A deck that points at another valid theme would
// still find that theme's variables in its CSS (every built CSS holds all four blocks), so the choice is pinned here.
// A new deck has to be added on purpose.
const pinned = {
	'ja/2023-12-16-sapporo-vim': 'white',
	'ja/2024-02-04-sapporo-vim': 'white',
	'ja/2025-05-22-midas-cursor-tips': 'genda',
	'ja/2025-06-03-self-introduction-1page': 'beige',
	'ja/2025-08-08-midas-ai': 'beige',
	'ja/2025-11-07-tamesare-data-sapporo-opening': 'simple',
	'ja/2025-11-07-tamesare-data-sapporo-uma-chan': 'simple',
	'ja/2026-03-05-multi-agent-orchestration': 'simple',
	'ja/2026-03-06-kenro-py': 'simple',
	'ja/2026-05-28-codex-cli-agent-skills': 'simple',
	'ja/2026-06-30-context-design-harness': 'simple',
	'ja/2026-09-15-claude-code-databricks': 'simple',
	'ja/2026-10-15-terminal-night-3-tmux': 'simple',
	'ja/2026-11-04-entaar-meetup-postman': 'simple',
	'ja/2026-12-10-findy-lt-multi-agent': 'simple',
	'en/2026-02-13-databricks-cfp-demo': 'simple',
};
// Pin problems of the published decks: `themes` maps slug to the theme the deck picks.
const pinProblems = (themes) => {
	const found = [];
	for (const [slug, theme] of Object.entries(themes)) {
		if (!Object.hasOwn(pinned, slug)) found.push(`${slug} is not pinned to a theme`);
		else if (pinned[slug] !== theme) found.push(`${slug} picks "${theme}" but must pick "${pinned[slug]}"`);
	}
	for (const slug of Object.keys(pinned)) if (!Object.hasOwn(themes, slug)) found.push(`${slug} is pinned but not a published deck`);
	return found;
};

// Self-test: the check must be able to FAIL.
const good = Object.entries(expected).map(([t, v]) => `html[data-link-theme=${t}]{--deck-a:${v[0]};--deck-a-hover:${v[1]};--deck-muted:${v[2]}}`).join('') + 'html[data-link-theme] .slidev-layout a{color:var(--deck-a);border:0}html[data-link-theme] .slidev-layout a:hover{color:var(--deck-a-hover);border:0}';
assert.deepEqual(problems(good, 'beige'), [], 'self-test: complete CSS must pass');
assert.equal(problems('', 'beige').length, 3, 'self-test: CSS without the style must fail');
assert.equal(problems(good.replace('#8b743d', '#000000'), 'beige').length, 1, 'self-test: a wrong colour must fail');
assert.deepEqual(problems(good.replace('--deck-muted:gray}', '--deck-muted:gray;--extra:1}'), 'beige'), [], 'self-test: more variables after the footer grey must pass');
assert.equal(problems(good.replace('--deck-a-hover:#ae924d;', '--deck-a-hover:#000000;'), 'beige').length, 1, 'self-test: a wrong hover colour must fail');
assert.equal(problems(good.replace(';--deck-muted:gray}', '}'), 'beige').length, 1, 'self-test: a deleted --deck-muted variable must fail');
assert.equal(problems(good.replace('--deck-muted:gray}', '--deck-muted:#000000}'), 'beige').length, 1, 'self-test: a wrong footer grey must fail');
for (const [theme, values] of Object.entries(expected)) assert.equal(problems(good.replace(`--deck-muted:${values[2]}`, '--deck-muted:#123456'), theme).length, 1, `self-test: a wrong footer grey in the ${theme} theme must fail`);
assert.equal(problems(good.replace('.slidev-layout a:hover{color:var(--deck-a-hover);border:0}', ''), 'beige').length, 1, 'self-test: a deleted hover rule must fail');
assert.equal(problems(good.replace('.slidev-layout a:hover{color:var(--deck-a-hover)', '.slidev-layout a:hover{color:red'), 'beige').length, 1, 'self-test: a hover rule that stops using the hover colour must fail');
assert.deepEqual(pinProblems({ ...pinned }), [], 'self-test: the pinned themes must pass');
assert.equal(pinProblems({ ...pinned, 'ja/2025-08-08-midas-ai': 'genda' }).length, 1, 'self-test: a valid but wrong theme must fail');
assert.equal(pinProblems({ ...pinned, 'ja/2099-01-01-new-deck': 'simple' }).length, 1, 'self-test: an unpinned deck must fail');
assert.equal(pinProblems(Object.fromEntries(Object.entries(pinned).slice(1))).length, 1, 'self-test: a pinned deck that is gone must fail');

const decks = contentNames('slides').sort();
let checked = 0;
const picked = {};
for (const name of decks) {
	const slug = name.slice(0, -3).replaceAll('\\', '/');
	const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(contentFile('slides', name), 'utf8'));
	const metadata = match ? yaml.load(match[1]) : null;
	if (!metadata || metadata.draft !== false) continue;
	assert.ok(Array.isArray(metadata.addons) && metadata.addons.includes('../_chrome'), `${name}: front matter must list the addon ../_chrome (the shared deck style)`);
	// Slidev resolves an addon relative to the folder above the deck's folder (dirname(dirname(deck file)), src/content/<lang>/ for these decks), so each listed addon must be a folder there.
	const addonBase = dirname(dirname(contentFile('slides', name)));
	for (const addon of metadata.addons) assert.ok(existsSync(join(addonBase, addon, 'package.json')), `${name}: the addon ${addon} must resolve to a folder with a package.json`);
	const theme = metadata.htmlAttrs?.['data-link-theme'];
	assert.ok(theme, `${name}: htmlAttrs needs data-link-theme`);
	picked[slug] = theme;
	const [deckLang, ...deckName] = slug.split('/');
	const assets = join('dist', deckLang, 'slides', ...deckName, 'assets');
	const css = readdirSync(assets).filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(assets, f), 'utf8')).join('\n');
	const found = problems(css, theme);
	assert.deepEqual(found, [], `${name}: built CSS lacks the deck style (${found.join('; ')})`);
	checked += 1;
}
assert.ok(checked > 0, 'Expected published decks to check');
const pins = pinProblems(picked);
assert.deepEqual(pins, [], `Deck themes differ from the original decks: ${pins.join('; ')}`);
console.log(`Slide style check passed: ${checked} decks load the shared style with their theme's link colours.`);
