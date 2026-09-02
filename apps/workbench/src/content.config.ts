import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const articles = defineCollection({
	loader: glob({
		base: './src/content/articles',
		pattern: '**/*.{md,mdx}',
	}),
	schema: z.object({
		title: z.string(),
		description: z.string(),
		draft: z.boolean().default(false),
		updatedDate: z.coerce.date().optional(),
		tags: z.array(z.string()).optional(),
		series: z.string().optional(),
		newsletter: z
			.object({
				include: z.boolean().optional(),
				subject: z.string().optional(),
				preheader: z.string().optional(),
			})
			.optional(),
	}),
});

const podcast = defineCollection({
	loader: glob({
		base: './src/content/podcast',
		pattern: '**/*.{md,mdx}',
	}),
	schema: z.object({
		title: z.string(),
		description: z.string(),
		draft: z.boolean().default(false),
		pubDate: z.coerce.date(),
		duration: z.string().regex(/^\d{1,2}:\d{2}(?::\d{2})?$/),
		audio: z.object({
			url: z.string().url(),
			bytes: z.number().int().positive(),
			mimeType: z.string().default('audio/mpeg'),
		}),
		guid: z.string().optional(),
	}),
});

export const collections = { articles, podcast };
