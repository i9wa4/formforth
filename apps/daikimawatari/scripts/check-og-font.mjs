import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { missingChars, woffCodePoints } from '../src/lib/font-cmap.mjs';

// Every character listed in the coverage list must have a glyph in the bundled font; og-card.ts trusts the list to
// refuse a title the font cannot draw, so a list that drifts from the font would hide a missing-glyph box.
const dir = new URL('../src/assets/fonts/', import.meta.url);
const points = woffCodePoints(readFileSync(new URL('NotoSansJP-Bold-subset.woff', dir)));
const chars = readFileSync(new URL('NotoSansJP-Bold-subset.chars.txt', dir), 'utf8');
const missing = missingChars(chars, points);
assert.deepEqual(missing, [], `characters in the coverage list but not in the font: ${missing.map((code) => `U+${code.toString(16).toUpperCase().padStart(4, '0')}`).join(' ')}`);
console.log(`Checked the OG font: all ${[...chars].length} listed characters are in the woff (${points.size} code points in total)`);
