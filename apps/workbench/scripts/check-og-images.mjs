import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArticleMetadata } from '../src/content/article-metadata.mjs';

const publishedId = '2026-08-28-welcome-to-the-workbench';
const draftId = '2026-08-29-draft-workbench-note';
const outputRoot = resolve('dist');
const pngPath = resolve(outputRoot, 'og', `${publishedId}.png`);
const articlePath = resolve(outputRoot, 'articles', publishedId, 'index.html');
const generatorPath = resolve('scripts/generate-og-images.mjs');
const ogFontPaths = [
	resolve('src/assets/fonts/DejaVuSerif-Regular.ttf'),
	resolve('src/assets/fonts/DejaVuSerif-Bold.ttf'),
];

const generatorSource = readFileSync(generatorPath, 'utf8');
assert.match(generatorSource, /fontFiles:\s*ogFontFiles/, 'OG rendering must load repository-controlled font files.');
assert.match(generatorSource, /loadSystemFonts:\s*false/, 'OG rendering must not discover host system fonts.');
for (const fontPath of ogFontPaths) {
	assert.equal(existsSync(fontPath), true, `Required repository font is missing: ${fontPath}`);
	assert.deepEqual([...readFileSync(fontPath).subarray(0, 4)], [0, 1, 0, 0], `Repository font is not a TrueType font: ${fontPath}`);
}

execFileSync('pnpm', ['build'], { stdio: 'inherit' });

const png = readFileSync(pngPath);
assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], 'OG asset must be a PNG');
assert.equal(png.readUInt32BE(16), 1200, 'OG image width must be 1200px');
assert.equal(png.readUInt32BE(20), 630, 'OG image height must be 630px');
assert.ok(png.length > 1024, 'OG image must not be empty');
assert.equal(existsSync(resolve(outputRoot, 'og', `${draftId}.png`)), false, 'Drafts must not receive OGP assets');
assert.equal(readFileSync(articlePath, 'utf8').includes(`https://workbench.formforth.com/og/${publishedId}.png`), true);
assert.equal(readFileSync(articlePath, 'utf8').includes('name="twitter:image"'), true);

const fixtureRoot = mkdtempSync(join(tmpdir(), 'formforth-og-fixture-'));
const fixtureOutput = join(fixtureRoot, 'output');

function runFixtureChecks() {
const foldedSource = '---\ntitle: >-\n  Folded article\n  title\ndescription: |\n  A multiline description\n  remains a string.\n---\n';
assert.deepEqual(parseArticleMetadata(foldedSource, 'folded.md'), {
	title: 'Folded article title',
	description: 'A multiline description\nremains a string.\n',
	draft: false,
});
writeFileSync(join(fixtureRoot, '2026-09-02-folded-fixture.md'), foldedSource);
writeFileSync(join(fixtureRoot, '2026-09-02-draft-fixture.md'), '---\ntitle: "Flat draft"\ndescription: "Must not publish"\ndraft: true # remains a draft\n---\n');
const nestedRoot = join(fixtureRoot, 'nested');
mkdirSync(nestedRoot);
const fixture = spawnSync('node', ['scripts/generate-og-images.mjs'], {
	cwd: resolve('.'),
	env: { ...process.env, OG_ARTICLES_ROOT: fixtureRoot, OG_OUTPUT_ROOT: fixtureOutput },
	encoding: 'utf8',
});
assert.equal(fixture.status, 0, `${fixture.stderr}${fixture.stdout}`);
assert.equal(existsSync(join(fixtureOutput, '2026-09-02-folded-fixture.png')), true, 'Folded metadata must generate an image');
assert.equal(existsSync(join(fixtureOutput, '2026-09-02-draft-fixture.png')), false, 'Flat drafts with inline comments must not generate images');
writeFileSync(join(fixtureRoot, '2026-09-02-invalid-fixture.md'), '---\ndescription: "Missing title"\n---\n');
const invalid = spawnSync('node', ['scripts/generate-og-images.mjs'], {
	cwd: resolve('.'),
	env: { ...process.env, OG_ARTICLES_ROOT: fixtureRoot, OG_OUTPUT_ROOT: fixtureOutput },
	encoding: 'utf8',
});
assert.notEqual(invalid.status, 0, 'Invalid article metadata must fail generation');
assert.match(`${invalid.stderr}${invalid.stdout}`, /Article metadata requires title: 2026-09-02-invalid-fixture\.md/);
rmSync(join(fixtureRoot, '2026-09-02-invalid-fixture.md'));
writeFileSync(join(nestedRoot, '2026-09-02-draft-fixture.md'), '---\ntitle: "Nested draft"\ndescription: "Must be rejected"\ndraft: true # remains a draft\n---\n');
const nestedDraft = spawnSync('node', ['scripts/generate-og-images.mjs'], {
	cwd: resolve('.'),
	env: { ...process.env, OG_ARTICLES_ROOT: fixtureRoot, OG_OUTPUT_ROOT: fixtureOutput },
	encoding: 'utf8',
});
assert.notEqual(nestedDraft.status, 0, 'Nested draft sources must fail generation');
assert.match(
	`${nestedDraft.stderr}${nestedDraft.stdout}`,
	/Nested published article sources are not supported: "nested\/2026-09-02-draft-fixture"\. Move the file directly under src\/content\/articles\/\./,
);
rmSync(join(nestedRoot, '2026-09-02-draft-fixture.md'));
writeFileSync(join(nestedRoot, '2026-09-02-malformed-fixture.md'), 'not article frontmatter\n');
const nestedMalformed = spawnSync('node', ['scripts/generate-og-images.mjs'], {
	cwd: resolve('.'),
	env: { ...process.env, OG_ARTICLES_ROOT: fixtureRoot, OG_OUTPUT_ROOT: fixtureOutput },
	encoding: 'utf8',
});
assert.notEqual(nestedMalformed.status, 0, 'Malformed nested sources must fail generation');
assert.match(
	`${nestedMalformed.stderr}${nestedMalformed.stdout}`,
	/Nested published article sources are not supported: "nested\/2026-09-02-malformed-fixture"\. Move the file directly under src\/content\/articles\/\./,
);
rmSync(join(nestedRoot, '2026-09-02-malformed-fixture.md'));
writeFileSync(join(nestedRoot, '2026-09-02-published-fixture.md'), '---\ntitle: "Nested published"\ndescription: "Must be rejected"\n---\n');
const nestedPublished = spawnSync('node', ['scripts/generate-og-images.mjs'], {
	cwd: resolve('.'),
	env: { ...process.env, OG_ARTICLES_ROOT: fixtureRoot, OG_OUTPUT_ROOT: fixtureOutput },
	encoding: 'utf8',
});
assert.notEqual(nestedPublished.status, 0, 'Nested published sources must fail generation');
assert.match(
	`${nestedPublished.stderr}${nestedPublished.stdout}`,
	/Nested published article sources are not supported: "nested\/2026-09-02-published-fixture"\. Move the file directly under src\/content\/articles\/\./,
);
}

try {
	runFixtureChecks();
} finally {
	rmSync(fixtureRoot, { force: true, recursive: true });
	assert.equal(existsSync(fixtureRoot), false, `OG fixture cleanup failed: ${fixtureRoot}`);
}

console.log('OG images are valid 1200×630 PNGs, published-only, and linked from article social metadata.');
