import type { APIRoute, GetStaticPaths } from 'astro';
import { getPages } from '../../../../lib/get-pages';
import { parseId } from '../../../../lib/pages.mjs';
import { renderOgCard } from '../../../../lib/og-card';
import { assertOgId } from '../../../../lib/og-paths.mjs';

// One title card per published deck, at /og/<lang>/slides/<name>.png, the deck's own path with /og in front.
export const getStaticPaths = (async () => {
  const entries = await getPages('slides');
  return entries.map((entry) => ({ params: { lang: parseId(entry.id).lang, slug: assertOgId(parseId(entry.id).name) }, props: { title: entry.data.title } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params, props }) =>
  new Response(await renderOgCard(`${params.lang}/${params.slug}`, props.title), { headers: { 'Content-Type': 'image/png' } });
