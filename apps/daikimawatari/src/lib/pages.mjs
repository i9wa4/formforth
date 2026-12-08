// The one place that knows how a content id becomes a URL.
//
// Content lives in one folder tree, language first: src/content/<lang>/<section>/<name>.md. Its collection id is
// <lang>/<section>/<name>. The URLs have not moved yet: they are still /<section>/<lang>/<name>/, and urlOf() is the
// only function that says so. The URL change is a change to urlOf() and routeId() (and to the routes that use them).
export function parseId(id) {
  const match = /^(ja|en)\/(articles|slides)\/(.+)$/.exec(id);
  if (!match) throw new Error(`Invalid page id: ${JSON.stringify(id)}`);
  return { lang: match[1], section: match[2], name: match[3] };
}

// The page's URL path, with the trailing slash.
export function urlOf(id) {
  const { lang, section, name } = parseId(id);
  return `/${section}/${lang}/${name}/`;
}

// The id the two per-section collections used (<lang>/<name>): the route parameter of the page and the OG image
// routes, and the identifier the feed's older guids are built from.
export function routeId(id) {
  const { lang, name } = parseId(id);
  return `${lang}/${name}`;
}
