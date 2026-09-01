import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const publishedId = '2026-08-28-welcome-to-the-workbench';
const draftId = '2026-08-29-draft-workbench-note';
const outputRoot = resolve('dist');
const pngPath = resolve(outputRoot, 'og', `${publishedId}.png`);
const articlePath = resolve(outputRoot, 'articles', publishedId, 'index.html');

execFileSync('pnpm', ['build'], { stdio: 'inherit' });

const png = readFileSync(pngPath);
assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], 'OG asset must be a PNG');
assert.equal(png.readUInt32BE(16), 1200, 'OG image width must be 1200px');
assert.equal(png.readUInt32BE(20), 630, 'OG image height must be 630px');
assert.ok(png.length > 1024, 'OG image must not be empty');
assert.equal(existsSync(resolve(outputRoot, 'og', `${draftId}.png`)), false, 'Drafts must not receive OGP assets');
assert.equal(readFileSync(articlePath, 'utf8').includes(`https://workbench.formforth.com/og/${publishedId}.png`), true);
assert.equal(readFileSync(articlePath, 'utf8').includes('name="twitter:image"'), true);

const fixtureRoot = mkdtempSync(join(tmpdir(), 'formforth-og-invalid-'));
writeFileSync(join(fixtureRoot, '2026-09-02-invalid-fixture.md'), '---\ndescription: "Missing title"\n---\n');
const invalid = spawnSync('node', ['scripts/generate-og-images.mjs'], {
	cwd: resolve('.'),
	env: { ...process.env, OG_ARTICLES_ROOT: fixtureRoot, OG_OUTPUT_ROOT: join(fixtureRoot, 'output') },
	encoding: 'utf8',
});
rmSync(fixtureRoot, { force: true, recursive: true });
assert.notEqual(invalid.status, 0, 'Invalid article metadata must fail generation');
assert.match(`${invalid.stderr}${invalid.stdout}`, /requires title: 2026-09-02-invalid-fixture\.md/);

console.log('OG images are valid 1200×630 PNGs, published-only, and linked from article social metadata.');
