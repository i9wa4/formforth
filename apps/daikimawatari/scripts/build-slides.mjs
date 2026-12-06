import { execFileSync } from 'node:child_process';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import yaml from 'js-yaml';

const folder = 'src/content/slides';
const escapeAttribute = (value) => value
  .replaceAll('&', '&amp;')
  .replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;');

for (const name of (await readdir(folder, { recursive: true })).filter((x) => x.endsWith('.md')).sort()) {
  const file = join(folder, name);
  const slug = name.slice(0, -3).replaceAll('\\', '/');
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/.test(slug) || slug.split('/').at(-1) === 'index') {
    throw new Error(`Invalid slide filename: ${file}`);
  }
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(await readFile(file, 'utf8'));
  if (!match) throw new Error(`Missing frontmatter: ${file}`);
  const metadata = yaml.load(match[1]);
  if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) throw new Error(`Invalid frontmatter: ${file}`);
  if (metadata.draft !== false) continue;
  if (Object.hasOwn(metadata, 'slug')) throw new Error(`Custom slide slug is unsupported: ${file}`);
  if (typeof metadata.description !== 'string') throw new Error(`Missing description: ${file}`);

  const language = metadata.htmlAttrs?.lang ?? 'ja';
  if (typeof language !== 'string' || !/^[a-z]{2}(?:-[A-Za-z0-9]+)*$/.test(language)) {
    throw new Error(`Invalid slide language: ${file}`);
  }

  const output = resolve('dist', 'slides', slug);
  const args = ['build', file, '--base', `/slides/${slug}/`, '--out', output];
  if (metadata.presenterNotes !== true) args.push('--without-notes');
  execFileSync('slidev', args, { stdio: 'inherit' });

  const htmlFile = join(output, 'index.html');
  let html = await readFile(htmlFile, 'utf8');
  if (!html.includes('</head>')) throw new Error(`Missing head in built deck: ${htmlFile}`);
  const lang = metadata.htmlAttrs?.lang;
  if (lang !== undefined) {
    if (typeof lang !== 'string' || !/^[a-z]{2,3}(?:-[A-Za-z0-9]+)*$/.test(lang)) {
      throw new Error(`Invalid slide language: ${file}`);
    }
    if (!/<html lang="[^"]+">/.test(html)) throw new Error(`Missing HTML language in built deck: ${htmlFile}`);
    html = html.replace(/<html lang="[^"]+">/, `<html lang="${lang}">`);
  }
  const head = [
    `<meta name="description" content="${escapeAttribute(metadata.description)}">`,
    `<link rel="canonical" href="https://daikimawatari.formforth.com/slides/${slug}/">`,
    '<link rel="alternate" type="application/rss+xml" title="Daiki Mawatari RSS" href="/rss.xml">',
  ].join('\n');
  const htmlTag = /<html\b[^>]*>/i;
  if (!htmlTag.test(html)) throw new Error(`Missing html tag in built deck: ${htmlFile}`);
  const localized = html.replace(htmlTag, (tag) => {
    if (/\blang="[^"]*"/i.test(tag)) return tag.replace(/\blang="[^"]*"/i, `lang="${escapeAttribute(language)}"`);
    return tag.replace('<html', `<html lang="${escapeAttribute(language)}"`);
  });
  await writeFile(htmlFile, localized.replace('</head>', `${head}\n</head>`));
}
