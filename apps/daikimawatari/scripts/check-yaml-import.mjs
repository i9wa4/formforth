import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// js-yaml 5 has no default export, so a default import of it fails there ("does not provide an export named
// 'default'"). A namespace import or a named import works with js-yaml 4 and 5. This check fails when a default
// import of js-yaml comes back anywhere in scripts/ or src/. The examples below are built from parts so that this
// file does not contain the forbidden line itself.

// A default import: a bare name, or a bare name followed by a named list, then from 'js-yaml' (either quote).
const DEFAULT_IMPORT = /\bimport\s+[A-Za-z_$][\w$]*\s*(?:,\s*\{[^}]*\}\s*)?from\s*['"]js-yaml['"]/;

export const hasDefaultImport = (source) => DEFAULT_IMPORT.test(source);

// Self-test: the rule must be able to FAIL, and must let the allowed forms pass.
const from = (what, quote = "'") => ['import', what, 'from', `${quote}js-yaml${quote};`].join(' ');
assert.equal(hasDefaultImport(from('yaml')), true, 'self-test: a default import must fail');
assert.equal(hasDefaultImport(from('yaml', '"')), true, 'self-test: a default import with double quotes must fail');
assert.equal(hasDefaultImport(from('yaml, { load }')), true, 'self-test: a default plus named import must fail');
assert.equal(hasDefaultImport(from('* as yaml')), false, 'self-test: a namespace import must pass');
assert.equal(hasDefaultImport(from('{ load }')), false, 'self-test: a named import must pass');

const SOURCE_EXTENSIONS = new Set(['.mjs', '.js', '.ts', '.astro']);
const filesUnder = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
	if (entry.name === 'node_modules' || entry.name === 'dist') return [];
	const path = join(dir, entry.name);
	return entry.isDirectory() ? filesUnder(path) : [path];
});

export const defaultImportsIn = (root) => ['scripts', 'src']
	.flatMap((folder) => filesUnder(join(root, folder)))
	.filter((path) => SOURCE_EXTENSIONS.has(extname(path)))
	.filter((path) => hasDefaultImport(readFileSync(path, 'utf8')))
	.map((path) => path.slice(root.length + 1).replaceAll('\\', '/'));

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const root = fileURLToPath(new URL('..', import.meta.url)).replace(/[\\/]$/, '');
	const found = defaultImportsIn(root);
	assert.deepEqual(found, [], `A default import of js-yaml fails on js-yaml 5. Use \`import * as yaml from 'js-yaml'\` in: ${found.join(', ')}`);
	console.log('js-yaml import check passed: no default import of js-yaml in scripts/ or src/.');
}
