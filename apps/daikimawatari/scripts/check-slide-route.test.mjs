import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const builder = join(import.meta.dirname, 'build-slides.mjs');

test('published slide with a custom slug fails before deck output', () => {
  const fixture = mkdtempSync(join(tmpdir(), 'daiki-slide-route-'));
  try {
    const source = join(fixture, 'src', 'content', 'ja', 'slides');
    mkdirSync(source, { recursive: true });
    writeFileSync(join(source, 'filename.md'), '---\ntitle: Example\ndescription: Example\npublishedAt: 2024-01-01\ndraft: false\nslug: custom\n---\n\n# Example\n');
    const result = spawnSync(process.execPath, [builder], { cwd: fixture, encoding: 'utf8' });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Custom slide slug is unsupported: .*filename\.md/);
    assert.equal(existsSync(join(fixture, 'dist', 'ja', 'slides', 'filename')), false);
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
});
