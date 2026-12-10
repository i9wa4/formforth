import type { APIRoute, GetStaticPaths } from 'astro';
import { getPages } from '../../lib/get-pages';
import { urlOf } from '../../lib/pages.mjs';
import { renderOgCard } from '../../lib/og-card';
import { ogPathForPage } from '../../lib/og-paths.mjs';
import { site } from '../../lib/site.mjs';
import { LANGS, sectionText } from '../../lib/site-text.mjs';

// One card for every page, at /og/<page path>.png (the page URL with /og in front): the entry page, the two tops, the four lists,
// every published article and deck, and every resume page. The card is the same template everywhere: title, small description, address.
type Card = { title: string; description?: string; image?: string };
type Frontmatter = { title: string; description?: string };

const resumeModules = import.meta.glob('../{ja,en}/resume/**/*.md', { eager: true }) as Record<string, { frontmatter: Frontmatter }>;
const oneLine = (text?: string) => text?.split(/<br\s*\/?>|\r?\n/gi).map((line) => line.trim()).filter(Boolean).join(' ');

export const getStaticPaths = (async () => {
  const cards = new Map<string, Card>();
  cards.set('/', { title: site.name, description: site.description });
  for (const lang of LANGS) {
    cards.set(`/${lang}/`, { title: site.name, description: site.description });
    for (const section of ['articles', 'slides'] as const) {
      cards.set(`/${lang}/${section}/`, { title: sectionText[lang][section].title, description: sectionText[lang][section].description });
    }
  }
  for (const section of ['articles', 'slides'] as const) {
    for (const entry of await getPages(section, { unlisted: true })) cards.set(urlOf(entry.id), { title: entry.data.title, description: entry.data.description, image: entry.data.image });
  }
  for (const [file, module] of Object.entries(resumeModules)) {
    const path = `/${file.replace('../', '').replace(/\.md$/, '').replace(/(^|\/)index$/, '')}/`.replace('//', '/');
    cards.set(path, { title: module.frontmatter.title, description: oneLine(module.frontmatter.description) });
  }
  return [...cards].map(([path, card]) => ({ params: { slug: ogPathForPage(path).slice('/og/'.length, -'.png'.length) }, props: { ...card, path } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) =>
  new Response(await renderOgCard(props.path, props.title, props.description, props.image), { headers: { 'Content-Type': 'image/png' } });
