import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { badImageTexts } from '../src/lib/slide-captions.mjs';

// No slide may show, or carry as alt/title text, an image file name (see src/lib/slide-captions.mjs).
const folder = join('src', 'content', 'slides');
const files = readdirSync(folder, { recursive: true }).map(String).filter((name) => name.endsWith('.md'));
assert.ok(files.length > 0, 'Expected slide sources');
const problems = files.flatMap((name) => badImageTexts(readFileSync(join(folder, name), 'utf8')).map(({ text, why }) => `${name}: "${text}" looks like ${why}`));
assert.deepEqual(problems, [], `file-name-like image text in slides:\n${problems.join('\n')}`);
console.log(`Checked image alt, title and caption text in ${files.length} slide sources`);
