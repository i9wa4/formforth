import { getCollection } from 'astro:content';
import { parseId } from './pages.mjs';

type Section = 'articles' | 'slides';

// The pages of one section from the single `pages` collection. By default only published, listed pages come back (what the lists,
// Latest, the tag pages and the feeds show). `unlisted: true` adds the published pages with `listed: false` (what the page routes and
// the cards need); `drafts: true` adds the drafts too.
export const getPages = (section: Section, { drafts = false, unlisted = false }: { drafts?: boolean; unlisted?: boolean } = {}) =>
  getCollection('pages', (entry) => parseId(entry.id).section === section && (drafts || !entry.data.draft) && (unlisted || drafts || entry.data.listed));
