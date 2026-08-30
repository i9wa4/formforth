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

export const collections = { articles };
