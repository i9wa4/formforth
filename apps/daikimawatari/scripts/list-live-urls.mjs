// Print the public URL paths a built `dist` serves, one per line, sorted.
// Usage: node scripts/list-live-urls.mjs [dist]
//
// `scripts/old-urls.txt` was produced with this script from the build before the
// URL restructure. It lists pages (folders with an index.html), the RSS feed, the
// OG images and the article images. Slide deck internals (hashed files under
// `<deck>/assets/`, the deck 404 page) are not public URLs and are left out.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

export const listLiveUrls = (dist) => {
  const urls = [];
  for (const name of readdirSync(dist, { recursive: true }).map(String)) {
    const parts = name.split('/');
    if (parts[0] === '_astro') continue;
    if (parts[0] === 'slides' && parts.includes('assets')) continue;
    if (name === 'index.html') urls.push('/');
    else if (name.endsWith('/index.html')) urls.push(`/${name.slice(0, -'index.html'.length)}`);
    else if (name === 'rss.xml' || (parts[0] === 'og' && name.endsWith('.png')) || (parts[0] === 'articles' && parts[1] === 'assets' && /\.[a-z0-9]+$/i.test(name))) urls.push(`/${name}`);
  }
  return urls.sort();
};

if (process.argv[1]?.endsWith('list-live-urls.mjs')) {
  console.log(listLiveUrls(process.argv[2] ?? 'dist').join('\n'));
}
