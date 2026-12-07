import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { renderOgCard } from '../../../lib/og-card';
import { assertOgId } from '../../../lib/og-paths.mjs';

export const getStaticPaths = (async () => {
  const entries = await getCollection('articles', ({ data }) => !data.draft);
  return entries.map((entry) => ({ params: { slug: assertOgId(entry.id) }, props: { title: entry.data.title, image: entry.data.image } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params, props }) =>
  new Response(await renderOgCard(params.slug, props.title, props.image), { headers: { 'Content-Type': 'image/png' } });
