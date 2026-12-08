// Language switcher logic, kept free of Astro so node --test can import it.
//
// A "page" here is { section, url, lang, pair, draft }:
//   section  'articles' | 'slides' | 'resume'
//   url      the page path with a trailing slash
//   lang     'ja' | 'en'
//   pair     optional frontmatter key shared by the two language versions of one page
//   draft    true when the page is not published
//
// Pairing rule: a published page that DECLARES a key needs exactly one other published page with the
// same key, in the same section and in the other language. A page without a key has no twin and the
// switcher links to the other language's list page. A draft never counts as a twin.

export const origin = 'https://daikimawatari.formforth.com';

// The language-neutral English pages and the Japanese page their "日本語" link goes to. Change a target here.
export const NEUTRAL_JA = {
  '/': '/ja/resume/',
  '/articles/': '/articles/ja/',
  '/slides/': '/slides/ja/',
  '/resume/': '/ja/resume/',
};

// The per-language list pages are real counterparts of each other.
const LIST_TWINS = {
  '/articles/ja/': '/articles/en/',
  '/articles/en/': '/articles/ja/',
  '/slides/ja/': '/slides/en/',
  '/slides/en/': '/slides/ja/',
};

// Where a page without a twin sends the reader, and the exact link text.
const FALLBACK = {
  articles: { ja: ['/articles/en/', 'English（記事一覧へ）'], en: ['/articles/ja/', '日本語（記事一覧へ）'] },
  slides: { ja: ['/slides/en/', 'English（スライド一覧へ）'], en: ['/slides/ja/', '日本語（スライド一覧へ）'] },
  resume: { ja: ['/en/resume/', 'English（職務経歴書へ）'], en: ['/ja/resume/', '日本語（職務経歴書へ）'] },
};

export const fallbackStrings = () => Object.values(FALLBACK).flatMap((byLang) => Object.values(byLang).map(([, label]) => label));

// Problems that must fail the build; an empty list means every declared pair is sound.
export const validatePairs = (pages) => {
  const problems = [];
  const published = pages.filter((page) => !page.draft);
  const byKey = new Map();
  for (const page of published) {
    if (page.pair === undefined) continue;
    if (typeof page.pair !== 'string' || page.pair.trim() === '') problems.push(`Empty pair key on ${page.url}`);
    else byKey.set(page.pair, [...(byKey.get(page.pair) ?? []), page]);
  }
  for (const [key, members] of byKey) {
    const urls = members.map((m) => m.url).join(', ');
    if (members.length === 1) {
      const draftTwin = pages.some((p) => p.draft && p.pair === key);
      problems.push(`Pair "${key}" declared by ${urls} has no published twin${draftTwin ? ' (its twin is a draft)' : ''}`);
    } else if (members.length > 2) {
      problems.push(`Pair key "${key}" is used by ${members.length} pages: ${urls}`);
    } else {
      const [a, b] = members;
      if (a.lang === b.lang) problems.push(`Pair "${key}" joins two ${a.lang} pages: ${urls}`);
      if (a.section !== b.section) problems.push(`Pair "${key}" joins different sections: ${urls}`);
    }
  }
  for (const page of published) {
    if (page.lang !== 'ja' && page.lang !== 'en') problems.push(`Unsupported language "${page.lang}" on ${page.url}`);
  }
  return problems;
};

// url -> twin url for every valid pair (both directions).
export const twinMap = (pages) => {
  const twins = new Map();
  const byKey = new Map();
  for (const page of pages.filter((p) => !p.draft && p.pair !== undefined)) byKey.set(page.pair, [...(byKey.get(page.pair) ?? []), page]);
  for (const members of byKey.values()) {
    if (members.length !== 2) continue;
    twins.set(members[0].url, members[1].url);
    twins.set(members[1].url, members[0].url);
  }
  return twins;
};

const sectionOf = (pathname) => (pathname.startsWith('/articles/') ? 'articles' : pathname.startsWith('/slides/') ? 'slides' : /^\/(ja|en)\/resume\//.test(pathname) ? 'resume' : null);

// What the language line shows on one page.
//   current   the page language ('ja' | 'en')
//   other     the link to the other language: { lang, href, label, kind: 'twin' | 'list' | 'neutral' }
//   alternates  absolute hreflang URLs for real twins ({ ja, en, 'x-default' }), otherwise null
export const switchFor = (pathname, lang, twins) => {
  if (NEUTRAL_JA[pathname] !== undefined) {
    return { current: 'en', other: { lang: 'ja', href: NEUTRAL_JA[pathname], label: '日本語', kind: 'neutral' }, alternates: null };
  }
  const otherLang = lang === 'ja' ? 'en' : 'ja';
  const twin = LIST_TWINS[pathname] ?? twins.get(pathname);
  if (twin !== undefined) {
    const urls = lang === 'ja' ? { ja: pathname, en: twin } : { ja: twin, en: pathname };
    return {
      current: lang,
      other: { lang: otherLang, href: twin, label: otherLang === 'ja' ? '日本語' : 'English', kind: 'twin' },
      alternates: { ja: `${origin}${urls.ja}`, en: `${origin}${urls.en}`, 'x-default': `${origin}${urls.en}` },
    };
  }
  const section = sectionOf(pathname);
  if (section === null) throw new Error(`No language fallback for ${pathname}`);
  const [href, label] = FALLBACK[section][lang];
  return { current: lang, other: { lang: otherLang, href, label, kind: 'list' }, alternates: null };
};
