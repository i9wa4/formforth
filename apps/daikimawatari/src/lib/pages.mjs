// The one place that knows how a content id becomes a URL.
//
// Content lives in one folder tree, language first: src/content/<lang>/<section>/<name>.md. Its collection id is
// <lang>/<section>/<name>, and the URL is the same path with a trailing slash: /<lang>/<section>/<name>/.
export function parseId(id) {
  const match = /^(ja|en)\/(articles|slides)\/(.+)$/.exec(id);
  if (!match) throw new Error(`Invalid page id: ${JSON.stringify(id)}`);
  return { lang: match[1], section: match[2], name: match[3] };
}

// The page's URL path, with the trailing slash.
export function urlOf(id) {
  const { lang, section, name } = parseId(id);
  return `/${lang}/${section}/${name}/`;
}

// <lang>/<name>: the identifier of a page inside its section (the OG image path is built from it).
export function routeId(id) {
  const { lang, name } = parseId(id);
  return `${lang}/${name}`;
}
