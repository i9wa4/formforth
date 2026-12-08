import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { defaultImportsIn, hasDefaultImport } from './check-yaml-import.mjs';

// The forbidden line is built from parts so that this file does not contain it itself.
const bad = ['import', 'yaml', 'from', "'js-yaml';"].join(' ');
const good = ["import * as yaml from 'js-yaml';", "import { load } from 'js-yaml';"];

test('a default import is found, the allowed forms are not', () => {
	assert.equal(hasDefaultImport(bad), true);
	for (const line of good) assert.equal(hasDefaultImport(line), false, line);
});

test('files under scripts/ and src/ are scanned, other folders and file types are not', () => {
	const root = mkdtempSync(join(tmpdir(), 'yaml-import-'));
	try {
		for (const dir of ['scripts', 'src/lib', 'node_modules/x', 'dist']) mkdirSync(join(root, dir), { recursive: true });
		writeFileSync(join(root, 'scripts', 'ok.mjs'), `${good[0]}\n`);
		writeFileSync(join(root, 'scripts', 'bad.mjs'), `${bad}\n`);
		writeFileSync(join(root, 'src', 'lib', 'bad.ts'), `${bad}\n`);
		writeFileSync(join(root, 'scripts', 'notes.md'), `${bad}\n`);
		writeFileSync(join(root, 'node_modules', 'x', 'bad.mjs'), `${bad}\n`);
		writeFileSync(join(root, 'dist', 'bad.js'), `${bad}\n`);
		assert.deepEqual(defaultImportsIn(root).sort(), ['scripts/bad.mjs', 'src/lib/bad.ts']);
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
});
