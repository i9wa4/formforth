import { getCollection } from 'astro:content';
import { parseId } from './pages.mjs';

type Section = 'articles' | 'slides';

// The pages of one section from the single `pages` collection. Drafts are left out unless asked for.
export const getPages = (section: Section, { drafts = false }: { drafts?: boolean } = {}) =>
  getCollection('pages', (entry) => parseId(entry.id).section === section && (drafts || !entry.data.draft));
