// The words of the pages that are not content (tops, lists), per language. They live in src/site.yaml (ui).
import { site } from './site.mjs';

export const LANGS = ['ja', 'en'];

// Titles and descriptions are the same English text on both languages' pages (the resume page keeps its Japanese title in its own file).
export const sectionText = Object.fromEntries(LANGS.map((lang) => [lang, {
  articles: { title: site.ui[lang].sections.articles.title, description: site.descriptions.articles },
  slides: { title: site.ui[lang].sections.slides.title, description: site.descriptions.slides },
  tags: { title: site.ui[lang].sections.tags.title, description: site.descriptions.tags },
  empty: site.ui[lang].empty,
}]));

// The section name on a row of a tag page and of the Latest block (articles and slides are listed together), English on both languages' pages.
export const rowLabel = { articles: 'Article', slides: 'Slide' };

// The item count shown next to a tag on the tag list (articles and slides together).
export const countLabel = (count) => `${count} ${count === 1 ? 'item' : 'items'}`;

// The links on a language top, in order: label and path.
export const topNav = Object.fromEntries(LANGS.map((lang) => [lang, site.ui[lang].nav.map((item) => [item.label, item.path])]));
