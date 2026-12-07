import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const schema = z.object({
  title: z.string(),
  lang: z.enum(['ja', 'en']).default('ja'),
  description: z.string(),
  publishedAt: z.coerce.date(),
  categories: z.array(z.string()).default([]),
  draft: z.boolean().default(true),
  // Shared by the two language versions of one page; see src/lib/lang-pairs.mjs.
  pair: z.string().min(1).optional(),
  image: z.string()
    .regex(/^\/[^?#\\]+\.(?:jpe?g|png)$/i)
    .refine((path) => !path.split('/').includes('..'), 'image path must not contain ".."')
    .optional(),
});

const articles = defineCollection({
  loader: glob({ base: './src/content/articles', pattern: '**/*.md' }),
  schema,
});

const slides = defineCollection({
  loader: glob({ base: './src/content/slides', pattern: '**/*.md' }),
  schema,
});

export const collections = { articles, slides };
