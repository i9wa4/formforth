// Language switcher logic, kept free of Astro so node --test can import it.
//
// A "page" here is { section, url, lang, pair, draft, listed }:
//   section  'articles' | 'slides' | 'resume'
//   url      the page path with a trailing slash
//   lang     'ja' | 'en'
//   pair     optional frontmatter key shared by the two language versions of one page
//   draft    true when the page is not published
//   listed   false for a published page that is left out of the lists and the switcher (default true)
//
// Pairing rule: a published page that DECLARES a key needs exactly one other published page with the
// same key, in the same section and in the other language. A page without a key has no twin and the
// switcher links to the other language's list page. A draft never counts as a twin.
// Pairs are validated over every published page, listed or not. A page with `listed: false` is never linked by the switcher, so a pair
// of one listed and one unlisted page is allowed: the listed page links to its language's list page, as a page without a twin does.

import { site } from './site.mjs';

export const origin = site.origin;

// The pages that are real counterparts of each other without a pair key: the two language tops and the per-language lists.
const LIST_TWINS = {
  '/ja/': '/en/',
  '/en/': '/ja/',
  '/ja/articles/': '/en/articles/',
  '/en/articles/': '/ja/articles/',
  '/ja/slides/': '/en/slides/',
  '/en/slides/': '/ja/slides/',
  '/ja/tags/': '/en/tags/',
  '/en/tags/': '/ja/tags/',
};

// Where a page without a twin sends the reader, and the exact link text.
const FALLBACK = {
  articles: { ja: ['/en/articles/', 'English（記事一覧へ）'], en: ['/ja/articles/', '日本語（記事一覧へ）'] },
  slides: { ja: ['/en/slides/', 'English（スライド一覧へ）'], en: ['/ja/slides/', '日本語（スライド一覧へ）'] },
  resume: { ja: ['/en/resume/', 'English（職務経歴書へ）'], en: ['/ja/resume/', '日本語（職務経歴書へ）'] },
  // A tag that only one language uses: the other language's top.
  tags: { ja: ['/en/', 'English（トップへ）'], en: ['/ja/', '日本語（トップへ）'] },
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
  for (const page of pages.filter((p) => !p.draft && p.listed !== false && p.pair !== undefined)) byKey.set(page.pair, [...(byKey.get(page.pair) ?? []), page]);
  for (const members of byKey.values()) {
    if (members.length !== 2) continue;
    twins.set(members[0].url, members[1].url);
    twins.set(members[1].url, members[0].url);
  }
  return twins;
};

const sectionOf = (pathname) => /^\/(?:ja|en)\/(articles|slides|resume|tags)\//.exec(pathname)?.[1] ?? null;

// What the language line shows on one page.
//   current   the page language ('ja' | 'en')
//   other     the link to the other language: { lang, href, label, kind: 'twin' | 'list' }
//   alternates  absolute hreflang URLs for real twins ({ ja, en, 'x-default' }), otherwise null
export const switchFor = (pathname, lang, twins) => {
  const otherLang = lang === 'ja' ? 'en' : 'ja';
  const twin = LIST_TWINS[pathname] ?? twins.get(pathname);
  if (twin !== undefined) {
    const urls = lang === 'ja' ? { ja: pathname, en: twin } : { ja: twin, en: pathname };
    return {
      current: lang,
      other: { lang: otherLang, href: twin, label: site.language[otherLang].name, kind: 'twin' },
      alternates: { ja: `${origin}${urls.ja}`, en: `${origin}${urls.en}`, 'x-default': `${origin}${urls.en}` },
    };
  }
  const section = sectionOf(pathname);
  if (section === null) throw new Error(`No language fallback for ${pathname}`);
  const [href, label] = FALLBACK[section][lang];
  return { current: lang, other: { lang: otherLang, href, label, kind: 'list' }, alternates: null };
};
