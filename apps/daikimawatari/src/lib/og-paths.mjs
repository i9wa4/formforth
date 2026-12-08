// One place that maps a content id to its OG image path, so the page that points at the PNG and the route that
// writes it cannot drift apart. The id is <lang>/<name>; the card sits at /og/<lang>/<section>/<name>.png, the page
// URL with /og in front. The name can hold a slash, which is why both routes use a rest parameter ([...slug]);
// check-og-paths.test.mjs keeps it that way.
const KINDS = new Set(['articles', 'slides']);

export function assertOgId(id) {
  // '%', '?' and '#' are refused because new URL() would decode or cut them (%2e%2e becomes '..'); control characters because no real id has one.
  const bad = typeof id !== 'string' || id === '' || id.includes('\\') || /[%?#\u0000-\u001f\u007f]/.test(id) || id.split('/').some((part) => part === '' || part === '.' || part === '..');
  if (bad) throw new Error(`Invalid content id for an OG image path: ${JSON.stringify(id)}`);
  return id;
}

export function ogPngPath(kind, id) {
  if (!KINDS.has(kind)) throw new Error(`Unknown OG image kind: ${JSON.stringify(kind)}`);
  const [lang, ...name] = assertOgId(id).split('/');
  if (name.length === 0) throw new Error(`An OG image id is <lang>/<name>: ${JSON.stringify(id)}`);
  return `/og/${lang}/${kind}/${name.join('/')}.png`;
}

// The card of any page: its URL path with /og in front and .png at the end (the entry page is /og/index.png).
// /ja/ -> /og/ja.png, /ja/articles/ -> /og/ja/articles.png, /ja/articles/<name>/ -> /og/ja/articles/<name>.png.
export function ogPathForPage(pagePath) {
  const clean = pagePath.replace(/^\/|\/$/g, '');
  return `/og/${clean === '' ? 'index' : assertOgId(clean)}.png`;
}
