import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as yaml from 'js-yaml';
import { topDescription } from '../src/lib/site-description.mjs';
import { contentFile, contentNames } from '../src/lib/content-files.mjs';

// Where a page description is shown, and where it is not:
// - the top page shows topDescription (the same constant as its meta and og descriptions) exactly once, in full;
// - every published article page shows its front matter description exactly once under the title (class "lead");
// - every article and slide list shows, for each item, that item's description exactly once (class "desc");
// - the resume pages (which show their own description in a different element) and the slide decks never carry these classes.

const decode = (value) => value.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&#x27;', "'").replaceAll('&amp;', '&');
const normalise = (value) => value.replace(/\s+/g, ' ').trim();
const textsOf = (html, tag, className) => [...html.matchAll(new RegExp(`<${tag}\\b[^>]*\\bclass="${className}"[^>]*>([\\s\\S]*?)</${tag}>`, 'g'))].map((match) => normalise(decode(match[1])));

// Problems of one page: `expected` lists the descriptions the page must show, each once, under tag.className.
export const problems = (html, tag, className, expected, what) => {
	const found = textsOf(html, tag, className).sort();
	const wanted = expected.map(normalise).sort();
	if (JSON.stringify(found) === JSON.stringify(wanted)) return [];
	return [`${what}: expected ${wanted.length} description(s) in <${tag} class="${className}">, found ${found.length}${wanted.length === 1 && found.length === 1 ? ` (found "${found[0]}")` : ''}`];
};

// Self-test: the check must be able to FAIL.
assert.deepEqual(problems('<p class="lead" data-astro-cid-x>A &amp; B</p>', 'p', 'lead', ['A & B'], 't'), [], 'self-test: a page with its description once must pass');
assert.equal(problems('<p class="lead">A</p><p class="lead">A</p>', 'p', 'lead', ['A'], 't').length, 1, 'self-test: a duplicated description must fail');
assert.equal(problems('<h1>T</h1>', 'p', 'lead', ['A'], 't').length, 1, 'self-test: a missing description must fail');
assert.equal(problems('<p class="lead">B</p>', 'p', 'lead', ['A'], 't').length, 1, 'self-test: a wrong description must fail');
assert.equal(problems('<span class="desc">A</span>', 'span', 'desc', ['A', 'B'], 't').length, 1, 'self-test: a list item without its description must fail');
assert.equal(problems('<span class="desc">B</span><span class="desc">A</span>', 'span', 'desc', ['A', 'B'], 't').length, 0, 'self-test: list descriptions in another order must pass');

const read = (path) => readFileSync(join('dist', path), 'utf8');
const entriesOf = (section) => {
	return contentNames(section).sort().flatMap((name) => {
		const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(contentFile(section, name), 'utf8'));
		const data = match ? yaml.load(match[1]) : null;
		// The lists show only published, listed pages (a page with `listed: false` is in no list, so it has no row to check).
		if (!data || data.draft !== false || data.listed === false) return [];
		assert.ok(typeof data.description === 'string' && normalise(data.description) !== '', `${section}/${name}: a published page needs a description`);
		return [{ id: name.slice(0, -3).replaceAll('\\', '/'), description: data.description }];
	});
};

const found = [];
for (const lang of ['ja', 'en']) found.push(...problems(read(`${lang}/index.html`), 'p', 'description', [topDescription], `top page /${lang}/`));
found.push(...problems(read('index.html'), 'p', 'description', [topDescription], 'entry page /'));

let pages = 0;
for (const section of ['articles', 'slides']) {
	const entries = entriesOf(section);
	assert.ok(entries.length > 0, `Expected published ${section}`);
	if (section === 'articles') {
		for (const entry of entries) {
			const [lang, ...name] = entry.id.split('/');
			found.push(...problems(read(`${lang}/articles/${name.join('/')}/index.html`), 'p', 'lead', [entry.description], `article ${entry.id}`));
			pages += 1;
		}
	}
	for (const [path, only] of [[`ja/${section}/index.html`, 'ja'], [`en/${section}/index.html`, 'en']]) {
		const shown = entries.filter((entry) => entry.id.startsWith(`${only}/`));
		found.push(...problems(read(path), 'span', 'desc', shown.map((entry) => entry.description), `list /${path.replace('index.html', '')}`));
		pages += 1;
	}
}

// The resume pages and the slide decks do not carry the new classes.
const walk = (dir) => readdirSync(join('dist', dir), { withFileTypes: true }).flatMap((item) => item.isDirectory() ? walk(join(dir, item.name)) : item.name === 'index.html' ? [join(dir, item.name)] : []);
const resumePages = ['ja/resume', 'en/resume'].flatMap((dir) => (existsSync(join('dist', dir)) ? walk(dir) : []));
for (const page of resumePages) {
	const html = read(page);
	if (/\bclass="(?:lead|desc)"/.test(html)) found.push(`${page}: a resume page must not carry the article description classes`);
}
for (const deck of ['ja', 'en'].flatMap((lang) => (existsSync(`dist/${lang}/slides`) ? walk(`${lang}/slides`).filter((page) => page.split('/').length > 3) : []))) {
	if (/<p\b[^>]*\bclass="lead"/.test(read(deck))) found.push(`${deck}: a slide deck must not carry the article description line`);
}

assert.deepEqual(found, [], `Page descriptions are wrong:\n${found.join('\n')}`);
console.log(`Description check passed: the top page shows its description once; ${pages} article pages and lists show theirs once; ${resumePages.length} resume pages and the slide decks show none of the new lines.`);
