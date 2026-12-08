import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { badImageTexts } from '../src/lib/slide-captions.mjs';
import { contentFile, contentNames } from '../src/lib/content-files.mjs';

// No slide may show, or carry as alt/title text, an image file name (see src/lib/slide-captions.mjs).
const files = contentNames('slides');
assert.ok(files.length > 0, 'Expected slide sources');
const problems = files.flatMap((name) => badImageTexts(readFileSync(contentFile('slides', name), 'utf8')).map(({ text, why }) => `${name}: "${text}" looks like ${why}`));
assert.deepEqual(problems, [], `file-name-like image text in slides:\n${problems.join('\n')}`);
console.log(`Checked image alt, title and caption text in ${files.length} slide sources`);
