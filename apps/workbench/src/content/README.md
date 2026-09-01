# Workbench Article Authoring

Use Markdown for ordinary Workbench articles. Create new articles by copying
`article-template.md` to `articles/YYYY-MM-DD-lowercase-ascii-slug.md`.

Use MDX only when an article needs embedded JSX, Astro, or component behavior.
MDX article files must use the same dated article ID convention, for example
`articles/YYYY-MM-DD-component-example.mdx`.
MDX is restricted to trusted-author content because expressions and imports
execute during the static build; ordinary prose stays in Markdown.
Exactly one source file may exist per article ID across `.md` and `.mdx`.

Public article URLs are derived from the article ID, not the source extension:

```text
articles/YYYY-MM-DD-example.md  -> /articles/YYYY-MM-DD-example/
articles/YYYY-MM-DD-example.mdx -> /articles/YYYY-MM-DD-example/
```

If a local rename between `.md` and `.mdx` leaves stale development artifacts,
stop the dev server, remove `node_modules/.astro`, and rebuild.

## Client JavaScript

Workbench is static-first: render articles, metadata, and other
non-interactive enrichment during the build whenever possible. Do not add
browser JavaScript merely for implementation convenience.

When a feature genuinely needs browser behavior, keep it small and isolated
and opt into client execution explicitly at that feature boundary. Examples
include a theme toggle or active table-of-contents highlighting. Static HTML,
ordinary links, inline SVG, and build-time processing remain the default for
article rendering, navigation, icons, OGP metadata, and external-link
enrichment.

Do not introduce a framework-wide client runtime, hydration, client-side
fetching, or a runtime service without a concrete interactive requirement.

## External Link Cards

Place an external URL alone in its own paragraph when it should render as a
link card:

```markdown
<https://example.com/reference>
```

The Workbench build attempts to fetch page metadata and renders the result as
static HTML. If metadata cannot be fetched, the paragraph falls back to an
ordinary link. Inline links stay inline.
