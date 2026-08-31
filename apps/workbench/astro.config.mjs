// @ts-check
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import { defineConfig } from 'astro/config';
import linkCards from './src/content/link-cards.mjs';

export default defineConfig({
	integrations: [mdx()],
	markdown: {
		processor: unified({ remarkPlugins: [linkCards()] }),
	},
});
