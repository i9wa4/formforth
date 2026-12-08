import type { APIRoute, GetStaticPaths } from 'astro';
import { getPages } from '../../../../lib/get-pages';
import { parseId } from '../../../../lib/pages.mjs';
import { renderOgCard } from '../../../../lib/og-card';
import { assertOgId } from '../../../../lib/og-paths.mjs';

export const getStaticPaths = (async () => {
  const entries = await getPages('articles');
  return entries.map((entry) => ({ params: { lang: parseId(entry.id).lang, slug: assertOgId(parseId(entry.id).name) }, props: { title: entry.data.title, image: entry.data.image } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params, props }) =>
  new Response(await renderOgCard(`${params.lang}/${params.slug}`, props.title, props.image), { headers: { 'Content-Type': 'image/png' } });
