import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Merge-conflict markers must never reach content: they build and pass every other check, then show up in the text
// readers see. Scans every text file under src/content.

const marker = /^(<{7}( |$)|\|{7}( |$)|>{7}( |$)|={7}$)/m;
export const hasMarker = (text) => marker.test(text);

assert.ok(hasMarker('a\n<<<<<<< ours\nb'), 'self-test: ours marker must be found');
assert.ok(hasMarker('a\n||||||| parent of 17dc39e (x)\nb'), 'self-test: diff3 base marker must be found');
assert.ok(hasMarker('a\n=======\nb'), 'self-test: separator must be found');
assert.ok(hasMarker('a\n>>>>>>> theirs\nb'), 'self-test: theirs marker must be found');
assert.ok(!hasMarker('a\n---\n= = =\nb ======= c'), 'self-test: ordinary text must pass');

const root = join('src', 'content');
const hits = [];
let files = 0;
for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
	if (!entry.isFile() || !/\.(md|mdx|css|vue|json|ya?ml|txt|html|svg)$/.test(entry.name)) continue;
	files += 1;
	const file = join(entry.parentPath, entry.name);
	if (hasMarker(readFileSync(file, 'utf8'))) hits.push(file);
}
assert.deepEqual(hits, [], `Merge-conflict markers in content: ${hits.join(', ')}`);
console.log(`Content marker check passed: ${files} files under src/content have no merge-conflict markers.`);
