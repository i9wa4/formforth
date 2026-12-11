// Build check: the pages in dist are exactly the pages the sources say, at the URLs the folders say.
// Expected pages: the entry page, the two language tops, the four lists, the two tag lists, one tag page per tag and language, every published article and deck
// (src/content/<lang>/<section>/<name>.md becomes /<lang>/<section>/<name>/) and every resume page
// (src/pages/<lang>/resume/**). Anything else with an index.html is a stray page. There are no redirects, so
// the old URL trees must be gone: /articles/, /slides/, /resume/ and /rss.xml answer 404.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as yaml from 'js-yaml';
import { contentFile, contentNames } from '../src/lib/content-files.mjs';
import { LANGS } from '../src/lib/site-text.mjs';
import { tagPageUrls } from '../src/lib/tags.mjs';

const read = (file) => readFileSync(file, 'utf8');
const frontMatter = (section, name) => yaml.load(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(read(contentFile(section, name)))?.[1] ?? '');
const published = (section) => contentNames(section).filter((name) => yaml.load(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(read(contentFile(section, name)))?.[1] ?? '')?.draft === false);
// Published pages that are also listed: only these give a tag page (a `listed: false` page is built but in no list or tag page).
const listedPublished = (section) => published(section).filter((name) => frontMatter(section, name).listed !== false);
const walk = (dir, prefix = '') => (existsSync(join(dir, prefix)) ? readdirSync(join(dir, prefix), { withFileTypes: true }).flatMap((entry) => entry.isDirectory() ? walk(dir, `${prefix}${entry.name}/`) : [`${prefix}${entry.name}`]) : []);

// What the sources say.
export const expectedUrls = (resumeFiles) => {
  const urls = ['/', ...LANGS.map((lang) => `/${lang}/`), ...LANGS.flatMap((lang) => ['articles', 'slides', 'tags'].map((section) => `/${lang}/${section}/`))];
  for (const section of ['articles', 'slides']) {
    for (const name of published(section)) urls.push(`/${name.split('/')[0]}/${section}/${name.slice(name.indexOf('/') + 1, -'.md'.length)}/`);
  }
  // One tag page per tag a published page uses, per language, under the /<lang>/tags/ list page.
  const items = ['articles', 'slides'].flatMap((section) => listedPublished(section).map((name) => ({ lang: name.split('/')[0], tags: frontMatter(section, name).tags ?? [], draft: false })));
  urls.push(...tagPageUrls(items));
  for (const file of resumeFiles) urls.push(`/${file.replace(/\.md$/, '').replace(/(^|\/)index$/, '')}/`.replace('//', '/'));
  return urls.sort();
};

// What dist holds: every folder with an index.html.
export const builtUrls = (dist) => walk(dist).filter((file) => file.endsWith('index.html')).map((file) => `/${file.slice(0, -'index.html'.length)}`).sort();

// The old trees and files that must not come back.
export const forbidden = (dist) => ['articles', 'slides', 'resume', 'og/articles', 'og/slides']
  .flatMap((dir) => walk(dist, `${dir}/`).filter((file) => !file.startsWith('articles/assets/')).map((file) => `/${file}`))
  .concat(['rss.xml', '_redirects'].filter((file) => existsSync(join(dist, file))).map((file) => `/${file}`));

if (process.argv[1]?.endsWith('check-url-tree.mjs')) {
  const dist = 'dist';
  const resumeFiles = LANGS.flatMap((lang) => walk(join('src', 'pages'), `${lang}/resume/`).filter((file) => file.endsWith('.md')));
  const expected = expectedUrls(resumeFiles);
  const built = builtUrls(dist);
  assert.deepEqual(built.filter((url) => !expected.includes(url)), [], 'Pages in dist that no source asks for');
  assert.deepEqual(expected.filter((url) => !built.includes(url)), [], 'Pages the sources ask for that dist lacks');
  for (const lang of LANGS) assert.ok(existsSync(join(dist, lang, 'rss.xml')), `Missing feed /${lang}/rss.xml`);
  assert.deepEqual(forbidden(dist), [], 'Old URLs that must answer 404 (there are no redirects)');
  console.log(`URL tree check passed: ${built.length} pages equal the sources (entry, 2 tops, 4 lists, 2 tag lists, ${tagPageUrls(['articles', 'slides'].flatMap((section) => listedPublished(section).map((name) => ({ lang: name.split('/')[0], tags: frontMatter(section, name).tags ?? [], draft: false })))).length} tag pages, ${published('articles').length} articles, ${published('slides').length} decks, ${resumeFiles.length} resume pages); the old /articles/, /slides/, /resume/ trees, /rss.xml and _redirects are gone.`);
}
