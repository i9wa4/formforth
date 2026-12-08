import { switchFor, twinMap, validatePairs } from './lang-pairs.mjs';
import { getPages } from './get-pages';
import { parseId, urlOf } from './pages.mjs';

type Lang = 'ja' | 'en';
type Page = { section: 'articles' | 'slides' | 'resume'; url: string; lang: Lang; pair?: string; draft: boolean };

// Résumé pages are plain Markdown pages, so their frontmatter is read from the files themselves.
const resumeModules = import.meta.glob('../pages/{ja,en}/resume/**/*.md', { eager: true }) as Record<string, { frontmatter: { lang?: Lang; pair?: string } }>;

const loadPages = async (): Promise<Page[]> => {
  const [articles, slides] = await Promise.all([getPages('articles', { drafts: true }), getPages('slides', { drafts: true })]);
  const resume = Object.entries(resumeModules).map(([file, module]): Page => ({
    section: 'resume',
    url: `/${file.replace('../pages/', '').replace(/\.md$/, '').replace(/\/?index$/, '')}/`.replace('//', '/'),
    lang: module.frontmatter.lang ?? 'ja',
    pair: module.frontmatter.pair,
    draft: false,
  }));
  return [
    ...articles.map((entry): Page => ({ section: 'articles', url: urlOf(entry.id), lang: parseId(entry.id).lang, pair: entry.data.pair, draft: entry.data.draft })),
    ...slides.map((entry): Page => ({ section: 'slides', url: urlOf(entry.id), lang: parseId(entry.id).lang, pair: entry.data.pair, draft: entry.data.draft })),
    ...resume,
  ];
};

// Validated once per build. A mismatched pair throws here, so the build fails on the first page that asks.
let twins: Promise<Map<string, string>> | undefined;
const getTwins = () => (twins ??= loadPages().then((pages) => {
  const problems = validatePairs(pages);
  if (problems.length > 0) throw new Error(`Language pair problems:\n${problems.map((p) => `  ${p}`).join('\n')}`);
  return twinMap(pages);
}));

export const getLangSwitch = async (pathname: string, lang: Lang) => switchFor(pathname, lang, await getTwins());
