import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Cache-busting value for og:image: the first 8 hex digits of a SHA-256 over everything that decides how a card looks
// (the renderer, the title fitting, the colours and the bundled font). The PNG path itself stays /og/<kind>/<content id>.png; only the
// query string changes when the template changes, so platforms that cache by URL fetch the new card once.
// File-system only (no satori import), so pages can use it. Paths are relative to the app root, the build's cwd.
const inputs = ['src/lib/og-card.ts', 'src/lib/og-title.mjs', 'src/lib/og-colors.mjs', 'src/assets/fonts/NotoSansJP-Bold-subset.woff'];
const cache = new Map();

export function ogCardVersion(root = process.cwd()) {
  if (!cache.has(root)) {
    const hash = createHash('sha256');
    for (const file of inputs) hash.update(readFileSync(join(root, file)));
    cache.set(root, hash.digest('hex').slice(0, 8));
  }
  return cache.get(root);
}
