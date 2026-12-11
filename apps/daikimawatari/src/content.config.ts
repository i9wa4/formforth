import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const schema = z.object({
  title: z.string(),
  // The language is the first folder (src/content/<lang>/...), never a field: a leftover `lang` fails the build.
  lang: z.never({ message: 'lang is not a field; the first folder of the file is its language' }).optional(),
  description: z.string(),
  publishedAt: z.coerce.date(),
  tags: z.array(z.string()).default([]),
  // draft: true (the default) builds no page at all. draft: false builds the page at its URL.
  draft: z.boolean().default(true),
  // listed: true (the default) puts a published page in the lists, tag pages, Latest, the feeds and the language switcher.
  // listed: false still builds the page at its URL but keeps it out of all of those and marks it noindex. draft wins over listed.
  listed: z.boolean().default(true),
  // Shared by the two language versions of one page; see src/lib/lang-pairs.mjs.
  pair: z.string().min(1).optional(),
  image: z.string()
    .regex(/^\/[^?#\\]+\.(?:jpe?g|png)$/i)
    .refine((path) => !path.split('/').includes('..'), 'image path must not contain ".."')
    .optional(),
});

// One collection for every page. Files sit in src/content/<lang>/<section>/ (ja or en; articles or slides) and the id is
// the path without .md; src/lib/pages.mjs maps an id to its URL. Folders that start with _ (the deck addon) are not pages.
const pages = defineCollection({
  loader: glob({ base: './src/content', pattern: '{ja,en}/{articles,slides}/**/*.md' }),
  schema,
});

export const collections = { pages };
