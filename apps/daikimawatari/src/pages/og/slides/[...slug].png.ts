import type { APIRoute, GetStaticPaths } from 'astro';
import { getPages } from '../../../lib/get-pages';
import { routeId } from '../../../lib/pages.mjs';
import { renderOgCard } from '../../../lib/og-card';
import { assertOgId } from '../../../lib/og-paths.mjs';

// One title card per published deck, at /og/slides/<content id>.png (the id is <lang>/<name>, like the deck's own path).
export const getStaticPaths = (async () => {
  const entries = await getPages('slides');
  return entries.map((entry) => ({ params: { slug: assertOgId(routeId(entry.id)) }, props: { title: entry.data.title } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params, props }) =>
  new Response(await renderOgCard(params.slug, props.title), { headers: { 'Content-Type': 'image/png' } });
