import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const schema = z.object({
  title: z.string(),
  description: z.string(),
  publishedAt: z.coerce.date(),
  draft: z.boolean().default(true),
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
