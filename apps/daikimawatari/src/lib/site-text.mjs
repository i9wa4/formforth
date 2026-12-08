// The words of the pages that are not content (tops, lists), per language. They live in src/site.yaml (ui).
import { site } from './site.mjs';

export const LANGS = ['ja', 'en'];

export const sectionText = Object.fromEntries(LANGS.map((lang) => [lang, { ...site.ui[lang].sections, empty: site.ui[lang].empty }]));

// The links on a language top, in order: label and path.
export const topNav = Object.fromEntries(LANGS.map((lang) => [lang, site.ui[lang].nav.map((item) => [item.label, item.path])]));
