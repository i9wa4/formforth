// The Markdown files of one section, for build scripts and checks (the site itself reads the `pages` collection).
// Files sit in src/content/<lang>/<section>/; a name here is `<lang>/<file>.md`, the shape the checks used while
// the folders were <section>/<lang>/.
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const LANGS = ['ja', 'en'];

// Names such as `ja/2024-01-01-init.md`, in language then file order. A language folder that does not exist is skipped.
export const contentNames = (section, root = 'src/content') => LANGS.flatMap((lang) => {
  const dir = join(root, lang, section);
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true }).map(String).filter((name) => name.endsWith('.md')).map((name) => `${lang}/${name.replaceAll('\\', '/')}`);
});

// The file behind a name from contentNames().
export const contentFile = (section, name, root = 'src/content') => {
  const [lang, ...rest] = name.split('/');
  return join(root, lang, section, ...rest);
};
